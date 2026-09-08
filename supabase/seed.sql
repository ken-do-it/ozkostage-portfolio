-- Local development data only. No production users, contact details, or secrets.
insert into public.cities (id, name, slug, state)
values ('10000000-0000-0000-0000-000000000001', 'Sydney', 'sydney', 'NSW')
on conflict (id) do nothing;

insert into public.companies (id, name, slug, description, city, is_active)
values (
  '20000000-0000-0000-0000-000000000001',
  'Demo Theatre',
  'demo-theatre',
  'Local development fixture',
  'Sydney',
  true
)
on conflict (id) do nothing;

insert into public.productions (
  id, company_id, title, slug, description, status,
  performance_start, performance_end, venue, ticket_price,
  ticket_price_on_link, is_published
)
values (
  '30000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000001',
  'Demo Production',
  'demo-production',
  'Local development fixture',
  'upcoming',
  '2030-01-12',
  '2030-01-13',
  'Demo Theatre',
  'AU$30',
  false,
  true
)
on conflict (id) do nothing;

insert into public.auditions (
  id, company_id, production_id, title, type, description,
  deadline, audition_date, status, is_published, location
)
values (
  '40000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000001',
  '30000000-0000-0000-0000-000000000001',
  'Demo Cast Audition',
  'cast',
  'Local development fixture',
  '2029-11-30',
  '2029-12-07',
  'open',
  true,
  'Sydney'
)
on conflict (id) do nothing;

insert into public.events (
  id, company_id, title, description, event_date, event_time,
  event_end_time, venue, is_published
)
values (
  '50000000-0000-0000-0000-000000000001',
  '20000000-0000-0000-0000-000000000001',
  'Demo Community Event',
  'Local development fixture',
  '2030-02-02',
  '14:00',
  '16:00',
  'Demo Theatre',
  true
)
on conflict (id) do nothing;
