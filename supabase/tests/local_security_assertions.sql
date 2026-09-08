do $$
declare
  failed_cases text;
begin
  select string_agg(format('%s / %s: %s', area, case_no, detail), E'\n')
    into failed_cases
  from rls_test_results
  where result <> 'PASS';

  if failed_cases is not null then
    raise exception E'RLS security regression suite failed:\n%', failed_cases;
  end if;
end $$;

do $$
declare
  failed_cases text;
begin
  select string_agg(format('%s: %s', case_no, detail), E'\n')
    into failed_cases
  from tracking_test_results
  where result <> 'PASS';

  if failed_cases is not null then
    raise exception E'Tracking security regression suite failed:\n%', failed_cases;
  end if;
end $$;

rollback;
