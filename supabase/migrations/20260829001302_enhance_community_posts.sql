alter table public.posts
  add column if not exists location text,
  add column if not exists schedule_text text,
  add column if not exists time_text text,
  add column if not exists fee_text text,
  add column if not exists external_url text;

alter table public.posts
  add constraint posts_location_length check (location is null or char_length(location) <= 200),
  add constraint posts_schedule_length check (schedule_text is null or char_length(schedule_text) <= 120),
  add constraint posts_time_length check (time_text is null or char_length(time_text) <= 120),
  add constraint posts_fee_length check (fee_text is null or char_length(fee_text) <= 120),
  add constraint posts_external_url_format check (
    external_url is null or external_url ~* '^https?://[^[:space:]]+$'
  );

grant update (image_urls, location, schedule_text, time_text, fee_text, external_url)
  on table public.posts to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'community',
  'community',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists community_media_insert_own on storage.objects;
drop policy if exists community_media_delete_own on storage.objects;

create policy community_media_insert_own
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'community'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy community_media_delete_own
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'community'
    and owner_id = (select auth.uid())::text
  );
