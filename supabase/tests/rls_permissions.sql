-- ============================================================
-- 권한 회귀 테스트 (읽기 전용 — 데이터를 남기지 않습니다)
--
-- 왜 필요한가:
--   컬럼 단위 REVOKE 가 조용히 무시되는 걸 세 번 겪었습니다. 테이블 단위 GRANT 가
--   남아 있으면 컬럼 REVOKE 는 아무 효과가 없는데 에러도 나지 않습니다. RLS 에
--   막힌 UPDATE 도 에러가 아니라 "0행"으로 돌아옵니다. 둘 다 화면상 정상으로
--   보이기 때문에, 확인은 매번 직접 해보는 수밖에 없습니다.
--
-- 실행 방법:
--   Supabase SQL Editor 에 이 파일 전체를 붙여넣고 실행하면
--   케이스별 PASS / FAIL 표가 나옵니다. FAIL 이 하나라도 있으면 배포하지 마세요.
--
-- 쓰기 테스트는 PL/pgSQL 의 블록 단위 롤백(BEGIN..EXCEPTION..END 는 암묵적
-- 세이브포인트)을 이용해 항상 되돌립니다. 관찰 결과는 변수에 담기므로 롤백돼도
-- 남습니다.
--
-- ⚠ 결과 기록(insert into rls_test_results)은 반드시 롤백되는 블록 **밖**에서
--   하세요. 안에서 하면 임시 테이블 삽입도 같이 롤백돼 결과가 통째로 사라집니다.
--
-- ⚠ "에러가 안 났다"를 통과로 삼지 마세요. RLS 는 UPDATE 를 막을 때 에러가 아니라
--   0행을 돌려줍니다. 아래 B 케이스처럼 값을 다시 읽어 확인해야 합니다.
--
-- 이 테스트 자체가 살아 있는지 확인하려면(음성 대조) 파일 맨 아래 주석을 보세요.
-- ============================================================

drop table if exists rls_test_results;
create temp table rls_test_results (
  seq     int generated always as identity,
  area    text,
  case_no text,
  result  text,
  detail  text
);

do $$
declare
  v_super      uuid;
  v_company_ad uuid;
  v_plain      uuid;
  v_co_a       uuid;
  v_co_b       uuid;
  v_ok         boolean;
  v_detail     text;
  v_n          int;
  v_total      int;
  v_after      text;
begin
  -- ── 테스트 대상 계정/극단 확보 ────────────────────────────
  select id into v_super from public.users where role = 'super_admin' limit 1;
  select id, company_id into v_company_ad, v_co_a
    from public.users where role = 'company_admin' and company_id is not null limit 1;
  select id into v_plain from public.users
    where role not in ('super_admin', 'company_admin') limit 1;
  select id into v_co_b from public.companies where id is distinct from v_co_a limit 1;

  if v_super is null or v_company_ad is null then
    insert into rls_test_results(area, case_no, result, detail)
    values ('setup', '-', 'SKIP', 'super_admin 또는 company_admin 계정이 없어 대부분의 케이스를 건너뜁니다');
    return;
  end if;

  -- ⚠ v_plain 이 null 이면 B 케이스가 전부 "0행 갱신 → 값이 안 바뀜 → PASS" 로
  --   거짓 통과한다. 아무것도 검증하지 않은 채 초록불이 켜지는 게 가장 나쁘므로
  --   조용히 넘기지 말고 실패로 표시한다.
  if v_plain is null then
    insert into rls_test_results(area, case_no, result, detail)
    values ('setup', '권한 없는 일반 계정이 존재한다', 'FAIL',
            'super_admin/company_admin 이 아닌 계정이 없어 권한 상승 케이스를 검증할 수 없음 — 테스트 계정을 만들고 다시 실행하세요');
    return;
  end if;

  -- ══════════════════════════════════════════════════════════
  -- A. 연락처 컬럼 노출 (컬럼 GRANT)
  --    테이블 단위 GRANT 가 되살아나면 여기서 잡힙니다.
  -- ══════════════════════════════════════════════════════════
  for v_detail in select unnest(array['anon', 'authenticated']) loop
    select count(*) into v_n
    from information_schema.column_privileges
    where table_schema = 'public' and table_name = 'users'
      and grantee = v_detail and privilege_type = 'SELECT'
      and column_name in ('email', 'phone');

    insert into rls_test_results(area, case_no, result, detail)
    values ('A. 연락처 노출',
            format('%s 는 users.email/phone 을 SELECT 할 수 없다', v_detail),
            case when v_n = 0 then 'PASS' else 'FAIL' end,
            format('SELECT 권한이 걸린 연락처 컬럼 %s개', v_n));
  end loop;

  -- 공개 아티스트 연락처 뷰는 존재 자체가 일괄 수집 경로가 되므로 제거되어야 한다.
  select count(*) into v_n
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relname = 'artist_contacts' and c.relkind = 'v';

  insert into rls_test_results(area, case_no, result, detail)
  values ('A. 연락처 노출',
          'artist_contacts 공개 뷰가 존재하지 않는다',
          case when v_n = 0 then 'PASS' else 'FAIL' end,
          format('발견된 뷰 %s개', v_n));

  -- user_contacts는 역할별 연락처 조회에 아직 사용한다. owner 권한 뷰이므로
  -- WHERE 절이 유일한 접근 제어이며, anon에게는 객체 권한도 없어야 한다.
  for v_detail in select unnest(array['user_contacts']) loop
    select coalesce(c.reloptions::text like '%security_invoker=true%', false) into v_ok
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relname = v_detail and c.relkind = 'v';

    insert into rls_test_results(area, case_no, result, detail)
    values ('A. 연락처 노출',
            format('%s 뷰는 owner 권한으로 동작한다', v_detail),
            case when v_ok is false then 'PASS' else 'FAIL' end,
            case when v_ok is null then '뷰가 존재하지 않음'
                 when v_ok then 'security_invoker=true 로 바뀜'
                 else 'security_invoker 미설정(owner)' end);
  end loop;

  select has_table_privilege('anon', 'public.user_contacts', 'select') into v_ok;
  insert into rls_test_results(area, case_no, result, detail)
  values ('A. 연락처 노출',
          'anon은 user_contacts를 SELECT 할 수 없다',
          case when not v_ok then 'PASS' else 'FAIL' end,
          case when v_ok then 'anon SELECT 권한이 남아 있음' else '권한 없음' end);

  -- 익명 공개 식별 정보는 댓글 작성자와 출연진 표시에 필요한 최소 범위다.
  -- 상세 프로필 데이터는 서버 전용 클라이언트가 공개 여부를 확인한 뒤 조회한다.
  for v_detail in
    select unnest(array[
      'role', 'bio', 'instagram_url', 'website_url', 'company_id',
      'created_at', 'updated_at', 'portfolio_urls', 'specialty'
    ])
  loop
    select has_column_privilege('anon', 'public.users', v_detail, 'select') into v_ok;
    insert into rls_test_results(area, case_no, result, detail)
    values ('A. 연락처 노출',
            'anon은 users 비공개 프로필 필드를 읽을 수 없다: ' || v_detail,
            case when not v_ok then 'PASS' else 'FAIL' end,
            case when v_ok then 'SELECT 권한이 남아 있음' else '권한 없음' end);
  end loop;

  select count(*) into v_n
  from pg_policies
  where schemaname = 'public'
    and tablename in ('productions', 'auditions', 'companies', 'events')
    and policyname in (
      'productions_company_admin',
      'auditions_company_admin', 'auditions_super_admin_all',
      'companies_super_admin_all',
      'events_delete', 'events_insert', 'events_select_own',
      'events_super_admin', 'events_update'
    )
    and roles = array['public']::name[];

  insert into rls_test_results(area, case_no, result, detail)
  values ('A. 연락처 노출',
          '관리 정책은 anon 요청에서 users를 조회하지 않는다',
          case when v_n = 0 then 'PASS' else 'FAIL' end,
          format('PUBLIC에 남은 관리 정책 %s개', v_n));

  -- 공개 콘텐츠 정책은 역할/명령별 하나만 있어야 한다. FOR ALL 정책과 공개
  -- SELECT 정책이 겹치면 같은 행에서 여러 권한식을 반복 평가하게 된다.
  select count(*) into v_n
  from (
    select p.tablename, p.cmd, policy_role
    from pg_policies p
    cross join lateral unnest(p.roles) policy_role
    where p.schemaname = 'public'
      and p.tablename in ('productions', 'companies', 'events', 'auditions')
      and policy_role in ('anon'::name, 'authenticated'::name)
    group by p.tablename, p.cmd, policy_role
    having count(*) > 1
  ) duplicated;

  insert into rls_test_results(area, case_no, result, detail)
  values ('A. 공개 정책 구조',
          '공개 콘텐츠는 역할과 명령별 중복 RLS 정책이 없다',
          case when v_n = 0 then 'PASS' else 'FAIL' end,
          format('중복 역할/명령 조합 %s개', v_n));

  select count(*) into v_n
  from pg_policies
  where schemaname = 'public'
    and tablename in ('productions', 'companies', 'events', 'auditions')
    and roles @> array['public']::name[];

  insert into rls_test_results(area, case_no, result, detail)
  values ('A. 공개 정책 구조',
          '공개 콘텐츠 정책은 PUBLIC 대신 anon/authenticated에 명시적으로 적용된다',
          case when v_n = 0 then 'PASS' else 'FAIL' end,
          format('PUBLIC 대상 정책 %s개', v_n));

  select count(*) into v_n
  from pg_policies
  where schemaname = 'public'
    and tablename in ('productions', 'companies', 'events', 'auditions');

  insert into rls_test_results(area, case_no, result, detail)
  values ('A. 공개 정책 구조',
          '각 공개 콘텐츠 테이블은 명시적 정책 5개를 가진다',
          case when v_n = 20 then 'PASS' else 'FAIL' end,
          format('정책 %s개 (기대값 20)', v_n));

  -- ══════════════════════════════════════════════════════════
  -- B. 권한 상승 (users.role / company_id)
  --    UPDATE GRANT 에는 role, company_id 가 그대로 있습니다.
  --    실제 방어선은 트리거 enforce_privileged_user_columns 입니다.
  -- ══════════════════════════════════════════════════════════
  begin
    perform set_config('request.jwt.claims',
      json_build_object('sub', v_plain, 'role', 'authenticated')::text, true);
    set local role authenticated;

    update public.users set role = 'super_admin' where id = v_plain;

    -- 에러가 안 났다고 통과가 아니다. RLS 는 막을 때 0행을 돌려주므로
    -- 값이 실제로 바뀌었는지 읽어서 확인한다.
    reset role;
    select role into v_after from public.users where id = v_plain;
    v_ok := (v_after is distinct from 'super_admin');
    v_detail := format('업데이트 후 role=%s', v_after);
    raise exception 'undo';
  exception when others then
    reset role;
    if sqlerrm <> 'undo' then
      v_ok := true;
      v_detail := '거부됨: ' || left(sqlerrm, 120);
    end if;
  end;

  insert into rls_test_results(area, case_no, result, detail)
  values ('B. 권한 상승', '일반 사용자가 자신의 role 을 바꿀 수 없다',
          case when v_ok then 'PASS' else 'FAIL' end, v_detail);

  begin
    perform set_config('request.jwt.claims',
      json_build_object('sub', v_plain, 'role', 'authenticated')::text, true);
    set local role authenticated;

    update public.users set company_id = v_co_a where id = v_plain;

    reset role;
    select company_id::text into v_after from public.users where id = v_plain;
    v_ok := (v_after is distinct from v_co_a::text);
    v_detail := format('업데이트 후 company_id=%s', coalesce(v_after, 'null'));
    raise exception 'undo';
  exception when others then
    reset role;
    if sqlerrm <> 'undo' then
      v_ok := true;
      v_detail := '거부됨: ' || left(sqlerrm, 120);
    end if;
  end;

  insert into rls_test_results(area, case_no, result, detail)
  values ('B. 권한 상승', '일반 사용자가 자신의 소속 극단을 바꿀 수 없다',
          case when v_ok then 'PASS' else 'FAIL' end, v_detail);

  -- 프로필 행이 지워진 계정(세션은 살아 있음)이 자기 행을 다시 만들면서
  -- role 을 직접 지정할 수 있는가. users_insert_own 은 auth.uid()=id 만 보고,
  -- PK 충돌도 없어서 실제로 통과했었다 (20260803085507 에서 막음).
  begin
    delete from public.users where id = v_plain;       -- 고아 상태 재현

    perform set_config('request.jwt.claims',
      json_build_object('sub', v_plain, 'role', 'authenticated')::text, true);
    set local role authenticated;

    insert into public.users (id, email, name, role, company_id)
    values (v_plain, 'probe@example.invalid', 'probe', 'super_admin', v_co_a);

    reset role;
    select role into v_after from public.users where id = v_plain;
    v_ok := (v_after is distinct from 'super_admin');
    v_detail := format('삽입 후 role=%s (super_admin 이면 실패)', v_after);
    raise exception 'undo';
  exception when others then
    reset role;
    if sqlerrm <> 'undo' then
      v_ok := true;
      v_detail := '거부됨: ' || left(sqlerrm, 120);
    end if;
  end;

  insert into rls_test_results(area, case_no, result, detail)
  values ('B. 권한 상승', '프로필이 없는 세션이 자기 행을 운영자로 만들 수 없다',
          case when v_ok then 'PASS' else 'FAIL' end, v_detail);

  -- ══════════════════════════════════════════════════════════
  -- C. 극단 경계 (events)
  --    운영자는 아무 극단에나, 극단 관리자는 자기 극단에만.
  -- ══════════════════════════════════════════════════════════
  begin
    perform set_config('request.jwt.claims',
      json_build_object('sub', v_super, 'role', 'authenticated')::text, true);
    set local role authenticated;

    insert into public.events (company_id, title, event_date, is_published)
    values (v_co_a, '__rls_test__', current_date, false);

    reset role;
    v_ok := true;
    v_detail := '삽입 성공';
    raise exception 'undo';
  exception when others then
    reset role;
    if sqlerrm <> 'undo' then
      v_ok := false;
      v_detail := '거부됨: ' || left(sqlerrm, 120);
    end if;
  end;

  insert into rls_test_results(area, case_no, result, detail)
  values ('C. 극단 경계', '운영자는 임의 극단의 이벤트를 등록할 수 있다',
          case when v_ok then 'PASS' else 'FAIL' end, v_detail);

  -- 비활성 극단은 공개 목록에서는 숨기되 담당 관리자의 SELECT까지 막으면
  -- UPDATE도 0행 처리된다. 잠시 비활성화한 뒤 담당자에게만 보이는지 확인한다.
  begin
    update public.companies set is_active = false where id = v_co_a;

    perform set_config('request.jwt.claims',
      json_build_object('sub', v_company_ad, 'role', 'authenticated')::text, true);
    set local role authenticated;
    select count(*) into v_n from public.companies where id = v_co_a;
    reset role;

    v_ok := (v_n = 1);
    v_detail := format('담당 관리자에게 보이는 행 %s개', v_n);
    raise exception 'undo';
  exception when others then
    reset role;
    if sqlerrm <> 'undo' then
      v_ok := false;
      v_detail := '조회 실패: ' || left(sqlerrm, 120);
    end if;
  end;

  insert into rls_test_results(area, case_no, result, detail)
  values ('C. 극단 경계', '극단 관리자는 자신의 비활성 극단을 계속 조회할 수 있다',
          case when v_ok then 'PASS' else 'FAIL' end, v_detail);

  begin
    perform set_config('request.jwt.claims',
      json_build_object('sub', v_company_ad, 'role', 'authenticated')::text, true);
    set local role authenticated;

    update public.companies
    set description = '__rls_cross_company_update__'
    where id = v_co_b;
    get diagnostics v_n = row_count;

    reset role;
    v_ok := (v_n = 0);
    v_detail := format('변경된 다른 극단 행 %s개', v_n);
    raise exception 'undo';
  exception when others then
    reset role;
    if sqlerrm <> 'undo' then
      v_ok := true;
      v_detail := '거부됨: ' || left(sqlerrm, 120);
    end if;
  end;

  insert into rls_test_results(area, case_no, result, detail)
  values ('C. 극단 경계', '극단 관리자는 다른 극단 정보를 수정할 수 없다',
          case when v_ok then 'PASS' else 'FAIL' end, v_detail);

  if v_co_b is null then
    insert into rls_test_results(area, case_no, result, detail)
    values ('C. 극단 경계', '극단 관리자는 남의 극단에 이벤트를 등록할 수 없다',
            'SKIP', '비교할 다른 극단이 없음');
  else
    begin
      perform set_config('request.jwt.claims',
        json_build_object('sub', v_company_ad, 'role', 'authenticated')::text, true);
      set local role authenticated;

      insert into public.events (company_id, title, event_date, is_published)
      values (v_co_b, '__rls_test__', current_date, false);

      reset role;
      v_ok := false;
      v_detail := '남의 극단에 삽입이 통과됨';
      raise exception 'undo';
    exception when others then
      reset role;
      if sqlerrm <> 'undo' then
        v_ok := true;
        v_detail := '거부됨: ' || left(sqlerrm, 120);
      end if;
    end;

    insert into rls_test_results(area, case_no, result, detail)
    values ('C. 극단 경계', '극단 관리자는 남의 극단에 이벤트를 등록할 수 없다',
            case when v_ok then 'PASS' else 'FAIL' end, v_detail);
  end if;

  -- ══════════════════════════════════════════════════════════
  -- D. 익명 공개 콘텐츠
  --    공개 목록은 로그인 없이 읽혀야 하고, 비공개 행은 보이면 안 된다.
  -- ══════════════════════════════════════════════════════════
  for v_detail in select unnest(array['productions', 'companies', 'events', 'auditions']) loop
    begin
      perform set_config('request.jwt.claims',
        json_build_object('role', 'anon')::text, true);
      set local role anon;

      execute format(
        'select count(*) from public.%I where %I = true',
        v_detail,
        case when v_detail = 'companies' then 'is_active' else 'is_published' end
      ) into v_n;

      reset role;
      insert into rls_test_results(area, case_no, result, detail)
      values ('D. 익명 공개 콘텐츠',
              format('anon은 공개 %s 목록을 조회할 수 있다', v_detail),
              'PASS', format('조회된 공개 행 %s개', v_n));
    exception when others then
      reset role;
      insert into rls_test_results(area, case_no, result, detail)
      values ('D. 익명 공개 콘텐츠',
              format('anon은 공개 %s 목록을 조회할 수 있다', v_detail),
              'FAIL', '조회 거부됨: ' || left(sqlerrm, 120));
    end;

    execute format(
      'select count(*) from public.%I where %I = false',
      v_detail,
      case when v_detail = 'companies' then 'is_active' else 'is_published' end
    ) into v_total;

    begin
      perform set_config('request.jwt.claims',
        json_build_object('role', 'anon')::text, true);
      set local role anon;
      execute format(
        'select count(*) from public.%I where %I = false',
        v_detail,
        case when v_detail = 'companies' then 'is_active' else 'is_published' end
      ) into v_n;
      reset role;

      v_ok := (v_n = 0);
      insert into rls_test_results(area, case_no, result, detail)
      values ('D. 익명 공개 콘텐츠',
              format('anon에게 비공개 %s 행이 노출되지 않는다', v_detail),
              case when v_ok then 'PASS' else 'FAIL' end,
              format('전체 비공개 %s개 중 anon 노출 %s개', v_total, v_n));
    exception when others then
      reset role;
      insert into rls_test_results(area, case_no, result, detail)
      values ('D. 익명 공개 콘텐츠',
              format('anon에게 비공개 %s 행이 노출되지 않는다', v_detail),
              'PASS', '비공개 조회 자체가 거부됨');
    end;
  end loop;

  -- ══════════════════════════════════════════════════════════
  -- E. 뒷정리 확인 — 위 블록들이 정말 되돌려졌는가
  -- ══════════════════════════════════════════════════════════
  select count(*) into v_n from public.events where title = '__rls_test__';
  insert into rls_test_results(area, case_no, result, detail)
  values ('E. 뒷정리', '테스트가 남긴 이벤트 행이 없다',
          case when v_n = 0 then 'PASS' else 'FAIL' end,
          format('남은 행 %s개', v_n));

  -- 위 상승 테스트는 사용자 행을 지웠다가 되돌린다. 정말 되돌아왔는지 확인한다.
  select count(*) into v_n from public.users where email like '%example.invalid';
  insert into rls_test_results(area, case_no, result, detail)
  values ('E. 뒷정리', '테스트가 남긴 사용자 행이 없다',
          case when v_n = 0 then 'PASS' else 'FAIL' end,
          format('남은 행 %s개', v_n));
end $$;

select area, case_no, result, detail
from rls_test_results
order by seq;

-- ============================================================
-- 음성 대조 (테스트가 정말 회귀를 잡는지 확인)
--
-- 전부 PASS 만 나오는 테스트는 아무것도 검증하지 않는 것과 구분되지 않습니다.
-- 아래를 실행하면 일부러 회귀를 만들고, 감지되는지 본 뒤 롤백합니다.
-- 2026-08-03 실행 결과: A1/A2 모두 "정상 감지".
--
-- do $$
-- declare
--   v_n int; v_ok boolean; r_grant text; r_view text;
-- begin
--   begin
--     grant select (email) on public.users to anon;
--     select count(*) into v_n from information_schema.column_privileges
--      where table_schema='public' and table_name='users' and grantee='anon'
--        and privilege_type='SELECT' and column_name in ('email','phone');
--     r_grant := case when v_n = 0 then '감지 실패' else '정상 감지' end;
--
--     alter view public.user_contacts set (security_invoker = true);
--     select coalesce(c.reloptions::text like '%security_invoker=true%', false) into v_ok
--       from pg_class c join pg_namespace n on n.oid=c.relnamespace
--      where n.nspname='public' and c.relname='user_contacts';
--     r_view := case when v_ok is false then '감지 실패' else '정상 감지' end;
--
--     raise exception 'undo';          -- GRANT/ALTER VIEW 까지 전부 되돌린다
--   exception when others then
--     if sqlerrm <> 'undo' then r_grant := 'ERROR: ' || sqlerrm; end if;
--   end;
--   raise notice 'A1=% A2=%', r_grant, r_view;
-- end $$;
--
-- 실행 후에는 아래로 원복을 반드시 확인하세요:
--   select count(*) from information_schema.column_privileges
--    where table_schema='public' and table_name='users'
--      and grantee in ('anon','authenticated') and privilege_type='SELECT'
--      and column_name in ('email','phone');            -- 0 이어야 함
--   select reloptions from pg_class where relname='user_contacts';  -- null 이어야 함
-- ============================================================
