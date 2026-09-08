-- Local-only deterministic fixtures for the security regression suite.
-- The runner executes this file and every test in one transaction, then rolls it back.
begin;

insert into public.companies (id, name, slug, description, city, is_active)
values
  ('b0000000-0000-0000-0000-000000000001', 'RLS Company A', 'rls-company-a', 'Local security fixture', 'Sydney', true),
  ('b0000000-0000-0000-0000-000000000002', 'RLS Company B', 'rls-company-b', 'Local security fixture', 'Sydney', false);

insert into auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
values
  (
    'a0000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000000',
    'authenticated', 'authenticated', 'super-admin@rls-test.local',
    crypt('local-test-only', gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', '{"name":"RLS Super Admin"}', now(), now()
  ),
  (
    'a0000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000000',
    'authenticated', 'authenticated', 'company-admin@rls-test.local',
    crypt('local-test-only', gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', '{"name":"RLS Company Admin"}', now(), now()
  ),
  (
    'a0000000-0000-0000-0000-000000000003',
    '00000000-0000-0000-0000-000000000000',
    'authenticated', 'authenticated', 'member@rls-test.local',
    crypt('local-test-only', gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', '{"name":"RLS Member"}', now(), now()
  );

update public.users
set role = 'super_admin'
where id = 'a0000000-0000-0000-0000-000000000001';

update public.users
set role = 'company_admin', company_id = 'b0000000-0000-0000-0000-000000000001'
where id = 'a0000000-0000-0000-0000-000000000002';

insert into public.productions (
  id, company_id, title, slug, description, status,
  performance_start, performance_end, venue, ticket_price_on_link, is_published
)
values
  (
    'c0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    'RLS Public Production', 'rls-public-production', 'Local security fixture',
    'upcoming', current_date + 30, current_date + 31, 'RLS Venue', false, true
  ),
  (
    'c0000000-0000-0000-0000-000000000002',
    'b0000000-0000-0000-0000-000000000001',
    'RLS Private Production', 'rls-private-production', 'Local security fixture',
    'upcoming', current_date + 30, current_date + 31, 'RLS Venue', false, false
  );

insert into public.auditions (
  id, company_id, production_id, title, type, description,
  deadline, audition_date, status, is_published, location
)
values
  (
    'd0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000001',
    'RLS Public Audition', 'cast', 'Local security fixture',
    current_date + 10, current_date + 14, 'open', true, 'Sydney'
  ),
  (
    'd0000000-0000-0000-0000-000000000002',
    'b0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000002',
    'RLS Private Audition', 'cast', 'Local security fixture',
    current_date + 10, current_date + 14, 'open', false, 'Sydney'
  );

insert into public.events (
  id, company_id, title, description, event_date, event_time,
  event_end_time, venue, is_published
)
values
  (
    'e0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    'RLS Public Event', 'Local security fixture', current_date + 20,
    '14:00', '16:00', 'RLS Venue', true
  ),
  (
    'e0000000-0000-0000-0000-000000000002',
    'b0000000-0000-0000-0000-000000000001',
    'RLS Private Event', 'Local security fixture', current_date + 20,
    '14:00', '16:00', 'RLS Venue', false
  );
