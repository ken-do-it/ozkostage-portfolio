/**
 * [극단 멤버 관리] - /api/company/members
 *
 * 멤버 추가/제거는 "타인의" users 행을 고쳐야 하는데, users의 RLS는 본인 행(users_update_own)과
 * super_admin(users_super_admin_all)만 허용한다. 그래서 브라우저에서 직접 update하면
 * company_admin에게는 에러 없이 0행 갱신으로 조용히 실패한다.
 * 또한 company_id 변경은 권한 상승 방지 트리거가 막고 있다(서버 호출만 허용).
 *
 * 따라서 이 라우트에서 권한을 직접 검증하고 service role로 수행한다.
 * service role은 RLS를 우회하므로, 아래 검증이 유일한 방어선이다:
 *  - 호출자는 company_admin 또는 super_admin이어야 한다
 *  - 대상 극단은 호출자 프로필에서 가져온다 (클라이언트가 보낸 값을 쓰지 않는다)
 *  - 다른 극단에 이미 소속된 사람은 가로챌 수 없다
 */
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

type Caller = { companyId: string }

/**
 * 역할만 확인한다. 소속 극단은 요구하지 않는다.
 *
 * 사용자 검색(GET)은 어느 극단에도 작용하지 않으므로 소속이 필요 없다.
 * 여기서 소속까지 요구했더니 **운영자(super_admin)는 company_id 가 없어** 400 을 받았고,
 * 클라이언트가 그것을 "검색 결과 없음"으로 표시해 원인을 알 수 없었다.
 */
async function authorizeRole(): Promise<
  { ok: true; role: string; companyId: string | null } | { ok: false; res: NextResponse }
> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { ok: false, res: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  const { data: profile } = await supabase
    .from('users')
    .select('role, company_id')
    .eq('id', user.id)
    .maybeSingle()

  if (!profile || (profile.role !== 'company_admin' && profile.role !== 'super_admin')) {
    return { ok: false, res: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }

  return { ok: true, role: profile.role, companyId: profile.company_id }
}

/** 소속을 실제로 바꾸는 작업(POST/PATCH/DELETE)에는 대상 극단이 반드시 필요하다 */
async function authorize(): Promise<{ ok: true; caller: Caller } | { ok: false; res: NextResponse }> {
  const auth = await authorizeRole()
  if (!auth.ok) return auth

  if (!auth.companyId) {
    return {
      ok: false,
      res: NextResponse.json({ error: '소속 공연단체가 지정되지 않은 계정입니다' }, { status: 400 }),
    }
  }

  return { ok: true, caller: { companyId: auth.companyId } }
}

async function readUserId(req: NextRequest): Promise<string | null> {
  try {
    const body = await req.json()
    const id = body?.userId
    return typeof id === 'string' && id.length > 0 ? id : null
  } catch {
    return null
  }
}

/**
 * 멤버로 추가할 사람 검색.
 *
 * 브라우저에서 users를 직접 조회하면 안 된다. 이름 검색은 그렇다 쳐도 이메일 부분 일치는
 * "이 이메일이 가입되어 있는가"를 캐낼 수 있는 열거 경로가 된다.
 * 따라서 이메일은 **정확히 일치할 때만** 찾고, 결과에 이메일을 되돌려주지 않는다.
 */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim() ?? ''
  if (q.length < 2) return NextResponse.json({ users: [] })

  // 왕복 한 번으로 끝낸다. 예전에는 getUser() + 역할 조회 + 검색으로 세 번이었고,
  // DB 가 다른 리전에 있으면 그 왕복이 검색 체감 속도를 그대로 결정했다.
  //
  // getUser() 를 생략해도 안전한 이유: RPC 는 PostgREST 를 거치며, PostgREST 가
  // JWT 서명을 검증한 뒤에야 함수가 실행된다. 함수 안의 auth.uid() 는 검증된 값이고
  // 역할 확인도 거기서 한다. (브라우저의 getSession() 이 위험한 것과는 다른 경우)
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('search_member_candidates', { p_query: q })

  if (error) {
    // 함수가 권한 부족을 42501 로 던진다
    if (error.code === '42501') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ users: data ?? [] })
}

/** 멤버 추가 — 미소속이거나 이미 우리 극단인 사람만 대상으로 삼는다 */
export async function POST(req: NextRequest) {
  const auth = await authorize()
  if (!auth.ok) return auth.res

  let body: { userId?: unknown; registerAsArtist?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
  }

  const targetId = typeof body.userId === 'string' && body.userId ? body.userId : null
  if (!targetId) return NextResponse.json({ error: 'userId가 필요합니다' }, { status: 400 })
  const registerAsArtist = body.registerAsArtist === true

  const admin = createAdminClient()
  const { data: target } = await admin
    .from('users')
    .select('id, company_id')
    .eq('id', targetId)
    .maybeSingle()

  if (!target) return NextResponse.json({ error: '사용자를 찾을 수 없습니다' }, { status: 404 })
  if (target.company_id && target.company_id !== auth.caller.companyId) {
    return NextResponse.json({ error: '이미 다른 공연단체에 소속된 사용자입니다' }, { status: 409 })
  }

  const { error } = await admin
    .from('users')
    .update({ company_id: auth.caller.companyId, is_artist_public: registerAsArtist })
    .eq('id', targetId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

/** 아티스트 디렉토리 노출 토글 — 우리 극단 소속에게만 */
export async function PATCH(req: NextRequest) {
  const auth = await authorize()
  if (!auth.ok) return auth.res

  let body: { userId?: unknown; isArtistPublic?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
  }

  const targetId = typeof body.userId === 'string' && body.userId ? body.userId : null
  if (!targetId) return NextResponse.json({ error: 'userId가 필요합니다' }, { status: 400 })
  if (typeof body.isArtistPublic !== 'boolean') {
    return NextResponse.json({ error: 'isArtistPublic이 필요합니다' }, { status: 400 })
  }

  const admin = createAdminClient()
  const { data: target } = await admin
    .from('users')
    .select('id, company_id')
    .eq('id', targetId)
    .maybeSingle()

  if (!target || target.company_id !== auth.caller.companyId) {
    return NextResponse.json({ error: '소속 멤버가 아닙니다' }, { status: 404 })
  }

  const { error } = await admin
    .from('users')
    .update({ is_artist_public: body.isArtistPublic })
    .eq('id', targetId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

/** 소속 제거 — 관리자 계정은 이 경로로 강등할 수 없다 */
export async function DELETE(req: NextRequest) {
  const auth = await authorize()
  if (!auth.ok) return auth.res

  const targetId = await readUserId(req)
  if (!targetId) return NextResponse.json({ error: 'userId가 필요합니다' }, { status: 400 })

  const admin = createAdminClient()
  const { data: target } = await admin
    .from('users')
    .select('id, role, company_id')
    .eq('id', targetId)
    .maybeSingle()

  if (!target || target.company_id !== auth.caller.companyId) {
    return NextResponse.json({ error: '소속 멤버가 아닙니다' }, { status: 404 })
  }
  if (target.role === 'company_admin' || target.role === 'super_admin') {
    return NextResponse.json({ error: '관리자 계정은 제거할 수 없습니다' }, { status: 403 })
  }

  const { error } = await admin
    .from('users')
    .update({ company_id: null, is_artist_public: false })
    .eq('id', targetId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
