// node --test review-tests/member-permissions.test.cjs (requires @electric-sql/pglite)
const {test, before, after} = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {resolve} = require('node:path')
const ts = require('typescript')
const {NextRequest} = require('next/server')
const {PGlite} = require('@electric-sql/pglite')
const read = file => readFileSync(resolve(__dirname, '..', file), 'utf8')
const db = new PGlite()
const uid = n => '00000000-0000-0000-0000-' + String(n).padStart(12,'0')

before(async () => {
  const snapshot = read('supabase/schema/public-schema.snapshot.sql')
  const sql = snapshot.match(/CREATE OR REPLACE FUNCTION public\.search_member_candidates\(p_query text\)[\s\S]*?\$function\$\s*;/)
  assert.ok(sql, 'Search function missing from snapshot')
  await db.exec(`
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS
      $$ SELECT current_setting('test.caller')::uuid $$;
    CREATE TABLE public.users(id uuid PRIMARY KEY, name text, email text, role text, profile_image_url text);
    INSERT INTO users SELECT ('00000000-0000-0000-0000-' || lpad(n::text,12,'0'))::uuid,
      'Member ' || n, 'm' || n || '@example.invalid',
      CASE n WHEN 1 THEN 'super_admin' WHEN 2 THEN 'company_admin' ELSE 'user' END, null
      FROM generate_series(1,8) n;
  `)
  await db.exec(sql[0])
})
after(async () => db.close())

async function search(caller, query) {
  await db.query("SELECT set_config('test.caller', $1, false)", [uid(caller)])
  return (await db.query('SELECT * FROM search_member_candidates($1)', [query])).rows
}
test('Ordinary accounts and missing profiles cannot search', async () => {
  for (const id of [3, 99]) await assert.rejects(search(id,'Member'), {code:'42501'})
})
test('Both admin roles can search without a company; results are limited', async () => {
  for (const id of [1,2]) {
    assert.equal((await search(id,'  member ')).length,5)
    assert.deepEqual(await search(id,'M'),[])
  }
})
test('Email requires exact match and is omitted from results', async () => {
  assert.deepEqual(await search(1,'m3@example'),[])
  assert.deepEqual(await search(1,'m3@example.invalid'),
    [{id:uid(3),name:'Member 3',profile_image_url:null}])
})

// Load the actual handler with isolated Supabase clients, never production settings.
function fixture(profile, target) {
  const writes = []
  const client = data => ({
    auth: {getUser: async () => ({data:{user:profile && {id:uid(1)}}})},
    from(table) {
      assert.equal(table,'users')
      return {
        select(){return this},
        eq(key,id){assert.equal(key,'id'); assert.equal(id,data.id); return this},
        async maybeSingle(){return {data}},
        update(change){writes.push(change);return this},
      }
    },
  })
  const deps = {
    'next/server': require('next/server'),
    '@/lib/supabase/server': {createClient:async () => client(profile)},
    '@/lib/supabase/admin': {createAdminClient:() => client(target)},
  }
  const code = ts.transpileModule(read('src/app/api/company/members/route.ts'),
    {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
  const handlers = {}
  new Function('require','exports',code)(id=>{assert.ok(Object.hasOwn(deps,id));return deps[id]},handlers)
  return {writes, handlers}
}
for (const [label, role, company, targetCompany, status] of [
  ['Anonymous',null,null,null,401],
  ['Ordinary user','user','A',null,403],
  ['Admin without a company','super_admin',null,null,400],
  ['Other company member','company_admin','A','B',409],
  ['Unassigned member','company_admin','A',null,200],
]) {
  test(label + ' POST returns ' + status, async () => {
    const {handlers,writes} = fixture(role && {role,id:uid(1),company_id:company},
      {id:uid(4),company_id:targetCompany})
    const response = await handlers.POST(new NextRequest('http://localhost/api/company/members',{
      method:'POST', body:JSON.stringify({userId:uid(4),companyId:'B'}),
    }))
    assert.equal(response.status,status)
    assert.deepEqual(writes,status===200 ? [{company_id:'A',is_artist_public:false}] : [])
  })
}


