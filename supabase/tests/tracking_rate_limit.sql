-- Ticket-click deduplication/rate-limit regression test.
-- All test clicks are created inside an exception block and rolled back.

drop table if exists tracking_test_results;
create temp table tracking_test_results (
  seq int generated always as identity,
  case_no text,
  result text,
  detail text
);

do $$
declare
  production_id uuid;
  rpc_result text;
  test_network_hash text := repeat('a', 64);
  inserted_count integer := 0;
  test_ok boolean := false;
  test_detail text := '';
begin
  select p.id into production_id
  from public.productions p
  where p.is_published = true
  limit 1;

  if production_id is null then
    insert into tracking_test_results(case_no, result, detail)
    values ('setup', 'SKIP', '공개 공연이 없어 클릭 기록을 검증할 수 없음');
    return;
  end if;

  begin
    rpc_result := public.record_ticket_click(
      production_id, lpad('1', 64, '0'), test_network_hash
    );
    test_ok := (rpc_result = 'recorded');
    test_detail := '첫 호출 결과=' || rpc_result;
    raise exception 'undo';
  exception when others then
    if sqlerrm <> 'undo' then
      test_ok := false;
      test_detail := '오류: ' || left(sqlerrm, 120);
    end if;
  end;
  insert into tracking_test_results(case_no, result, detail)
  values ('첫 클릭은 기록된다', case when test_ok then 'PASS' else 'FAIL' end, test_detail);

  begin
    rpc_result := public.record_ticket_click(
      production_id, lpad('1', 64, '0'), test_network_hash
    );
    rpc_result := public.record_ticket_click(
      production_id, lpad('1', 64, '0'), test_network_hash
    );
    test_ok := (rpc_result = 'duplicate');
    test_detail := '두 번째 호출 결과=' || rpc_result;
    raise exception 'undo';
  exception when others then
    if sqlerrm <> 'undo' then
      test_ok := false;
      test_detail := '오류: ' || left(sqlerrm, 120);
    end if;
  end;
  insert into tracking_test_results(case_no, result, detail)
  values ('같은 방문자의 10분 내 중복 클릭은 제외된다',
          case when test_ok then 'PASS' else 'FAIL' end, test_detail);

  begin
    for i in 1..60 loop
      rpc_result := public.record_ticket_click(
        production_id, lpad(to_hex(i), 64, '0'), test_network_hash
      );
    end loop;
    rpc_result := public.record_ticket_click(
      production_id, lpad(to_hex(61), 64, '0'), test_network_hash
    );

    select count(*) into inserted_count
    from public.link_clicks lc
    where lc.network_hash = test_network_hash;

    test_ok := (rpc_result = 'rate_limited' and inserted_count = 60);
    test_detail := format('61번째 결과=%s, 임시 기록=%s개', rpc_result, inserted_count);
    raise exception 'undo';
  exception when others then
    if sqlerrm <> 'undo' then
      test_ok := false;
      test_detail := '오류: ' || left(sqlerrm, 120);
    end if;
  end;
  insert into tracking_test_results(case_no, result, detail)
  values ('같은 네트워크의 분당 60회 초과 기록은 제한된다',
          case when test_ok then 'PASS' else 'FAIL' end, test_detail);

  insert into tracking_test_results(case_no, result, detail)
  values (
    '추적 RPC는 service_role만 실행할 수 있다',
    case when
      has_function_privilege('service_role', 'public.record_ticket_click(uuid,text,text)', 'execute')
      and not has_function_privilege('authenticated', 'public.record_ticket_click(uuid,text,text)', 'execute')
      and not has_function_privilege('anon', 'public.record_ticket_click(uuid,text,text)', 'execute')
    then 'PASS' else 'FAIL' end,
    '브라우저 역할의 직접 호출 차단'
  );
end $$;

select case_no, result, detail
from tracking_test_results
order by seq;
