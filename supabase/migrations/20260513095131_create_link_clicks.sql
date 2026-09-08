-- OzKoStage consolidated baseline migration.
-- Generated from the production schema on 2026-08-25, then completed with the
-- project-owned Auth trigger, Storage buckets/policies, and private helper schema.
-- It contains no production rows, auth users, storage objects, or secrets.
-- Later migration versions are retained as no-ops so local and production migration
-- histories stay aligned without replaying superseded intermediate states.

-- audition_applications
create table public.audition_applications (
  id uuid default gen_random_uuid() not null,
  audition_id uuid not null,
  user_id uuid not null,
  message text,
  portfolio_url text,
  attachment_url text,
  status text default 'pending'::text,
  admin_note text,
  created_at timestamp with time zone default now()
);

-- audition_comments
create table public.audition_comments (
  id uuid default gen_random_uuid() not null,
  audition_id uuid not null,
  user_id uuid not null,
  content text not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- auditions
create table public.auditions (
  id uuid default gen_random_uuid() not null,
  company_id uuid not null,
  production_id uuid,
  title text not null,
  type text not null,
  description text not null,
  requirements text,
  deadline date,
  audition_date date,
  contact_info text,
  status text default 'open'::text,
  is_published boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  location text,
  pay_info text,
  age_min smallint,
  age_max smallint,
  location_detail text,
  schedule_note text
);

-- bookmarks
create table public.bookmarks (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  production_id uuid not null,
  created_at timestamp with time zone default now()
);

-- cities
create table public.cities (
  id uuid default gen_random_uuid() not null,
  name text not null,
  slug text not null,
  state text,
  created_at timestamp with time zone default now()
);

-- companies
create table public.companies (
  id uuid default gen_random_uuid() not null,
  name text not null,
  slug text not null,
  description text,
  logo_url text,
  banner_url text,
  founded_year integer,
  contact_email text,
  instagram_url text,
  facebook_url text,
  website_url text,
  is_active boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  contact_phone text,
  city text
);

-- company_applications
create table public.company_applications (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  company_id uuid not null,
  status text default 'pending'::text,
  message text,
  created_at timestamp with time zone default now()
);

-- events
create table public.events (
  id uuid default gen_random_uuid() not null,
  company_id uuid,
  title text not null,
  description text,
  event_date date not null,
  event_time time without time zone,
  venue text,
  venue_address text,
  location text,
  fee text,
  capacity integer,
  registration_url text,
  image_url text,
  is_published boolean default true not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null,
  event_end_time time without time zone,
  host_name text
);

-- link_clicks
create table public.link_clicks (
  id uuid default gen_random_uuid() not null,
  production_id uuid not null,
  click_type text default 'ticket'::text not null,
  clicked_at timestamp with time zone default now() not null,
  visitor_hash text,
  network_hash text
);

-- notices
create table public.notices (
  id uuid default gen_random_uuid() not null,
  company_id uuid not null,
  author_id uuid not null,
  title text not null,
  content text not null,
  image_url text,
  is_pinned boolean default false,
  view_count integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- notifications
create table public.notifications (
  id uuid default gen_random_uuid() not null,
  user_id uuid,
  type text not null,
  title text not null,
  body text not null,
  is_read boolean default false,
  metadata jsonb,
  created_at timestamp with time zone default now()
);

-- performance_schedules
create table public.performance_schedules (
  id uuid default gen_random_uuid() not null,
  production_id uuid not null,
  show_date date not null,
  show_time time without time zone,
  show_number integer,
  notes text,
  created_at timestamp with time zone default now(),
  show_end_time time without time zone
);

-- performances
create table public.performances (
  id uuid default gen_random_uuid() not null,
  production_id uuid not null,
  performance_date date not null,
  start_time time without time zone not null,
  end_time time without time zone,
  is_cancelled boolean default false,
  note text,
  created_at timestamp with time zone default now()
);

-- post_comments
create table public.post_comments (
  id uuid default gen_random_uuid() not null,
  post_id uuid not null,
  author_id uuid not null,
  parent_id uuid,
  content text not null,
  is_deleted boolean default false not null,
  created_at timestamp with time zone default now() not null
);

-- post_likes
create table public.post_likes (
  id uuid default gen_random_uuid() not null,
  post_id uuid not null,
  user_id uuid not null,
  created_at timestamp with time zone default now() not null
);

-- posts
create table public.posts (
  id uuid default gen_random_uuid() not null,
  author_id uuid not null,
  category text not null,
  title text not null,
  content text not null,
  image_urls text[] default '{}'::text[],
  view_count integer default 0 not null,
  is_pinned boolean default false not null,
  is_deleted boolean default false not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- production_members
create table public.production_members (
  id uuid default gen_random_uuid() not null,
  production_id uuid not null,
  user_id uuid not null,
  role_in_production text not null,
  member_type text not null,
  character_name text,
  display_order integer default 0,
  created_at timestamp with time zone default now()
);

-- productions
create table public.productions (
  id uuid default gen_random_uuid() not null,
  company_id uuid not null,
  title text not null,
  slug text not null,
  description text,
  poster_url text,
  thumbnail_url text,
  genre text,
  status text default 'upcoming'::text,
  performance_start date,
  performance_end date,
  venue text,
  venue_address text,
  ticket_url text,
  ticket_price text,
  duration_minutes integer,
  is_published boolean default false,
  view_count integer default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  pamphlet_url text,
  early_bird_price text,
  early_bird_deadline date,
  ticket_qr_url text,
  student_price text,
  ticket_price_on_link boolean default false not null,
  promo_video_urls text[]
);

-- reviews
create table public.reviews (
  id uuid default gen_random_uuid() not null,
  production_id uuid not null,
  user_id uuid not null,
  rating integer not null,
  content text,
  is_spoiler boolean default false,
  is_deleted boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- users
create table public.users (
  id uuid not null,
  email text not null,
  name text not null,
  role text default 'user'::text not null,
  profile_image_url text,
  bio text,
  phone text,
  instagram_url text,
  website_url text,
  company_id uuid,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  is_artist_public boolean default false,
  portfolio_urls jsonb,
  specialty text[] default '{}'::text[]
);

-- audition_applications
alter table only public.audition_applications add constraint audition_applications_audition_id_user_id_key UNIQUE (audition_id, user_id);

-- audition_applications
alter table only public.audition_applications add constraint audition_applications_pkey PRIMARY KEY (id);

-- audition_comments
alter table only public.audition_comments add constraint audition_comments_pkey PRIMARY KEY (id);

-- auditions
alter table only public.auditions add constraint auditions_pkey PRIMARY KEY (id);

-- bookmarks
alter table only public.bookmarks add constraint bookmarks_pkey PRIMARY KEY (id);

-- bookmarks
alter table only public.bookmarks add constraint bookmarks_user_id_production_id_key UNIQUE (user_id, production_id);

-- cities
alter table only public.cities add constraint cities_pkey PRIMARY KEY (id);

-- cities
alter table only public.cities add constraint cities_slug_key UNIQUE (slug);

-- companies
alter table only public.companies add constraint companies_name_key UNIQUE (name);

-- companies
alter table only public.companies add constraint companies_pkey PRIMARY KEY (id);

-- companies
alter table only public.companies add constraint companies_slug_key UNIQUE (slug);

-- company_applications
alter table only public.company_applications add constraint company_applications_pkey PRIMARY KEY (id);

-- events
alter table only public.events add constraint events_pkey PRIMARY KEY (id);

-- link_clicks
alter table only public.link_clicks add constraint link_clicks_pkey PRIMARY KEY (id);

-- notices
alter table only public.notices add constraint notices_pkey PRIMARY KEY (id);

-- notifications
alter table only public.notifications add constraint notifications_pkey PRIMARY KEY (id);

-- performance_schedules
alter table only public.performance_schedules add constraint performance_schedules_pkey PRIMARY KEY (id);

-- performances
alter table only public.performances add constraint performances_pkey PRIMARY KEY (id);

-- post_comments
alter table only public.post_comments add constraint post_comments_pkey PRIMARY KEY (id);

-- post_likes
alter table only public.post_likes add constraint post_likes_pkey PRIMARY KEY (id);

-- post_likes
alter table only public.post_likes add constraint post_likes_post_id_user_id_key UNIQUE (post_id, user_id);

-- posts
alter table only public.posts add constraint posts_pkey PRIMARY KEY (id);

-- production_members
alter table only public.production_members add constraint production_members_pkey PRIMARY KEY (id);

-- production_members
alter table only public.production_members add constraint production_members_production_id_user_id_key UNIQUE (production_id, user_id);

-- productions
alter table only public.productions add constraint productions_pkey PRIMARY KEY (id);

-- productions
alter table only public.productions add constraint productions_slug_key UNIQUE (slug);

-- reviews
alter table only public.reviews add constraint reviews_pkey PRIMARY KEY (id);

-- reviews
alter table only public.reviews add constraint reviews_production_id_user_id_key UNIQUE (production_id, user_id);

-- users
alter table only public.users add constraint users_email_key UNIQUE (email);

-- users
alter table only public.users add constraint users_pkey PRIMARY KEY (id);

-- audition_applications
alter table only public.audition_applications add constraint audition_applications_status_check CHECK (status = ANY (ARRAY['pending'::text, 'reviewed'::text, 'accepted'::text, 'rejected'::text]));

-- auditions
alter table only public.auditions add constraint auditions_status_check CHECK (status = ANY (ARRAY['open'::text, 'closed'::text]));

-- auditions
alter table only public.auditions add constraint auditions_type_check CHECK (type = ANY (ARRAY['cast'::text, 'staff'::text, 'both'::text]));

-- company_applications
alter table only public.company_applications add constraint company_applications_status_check CHECK (status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text]));

-- events
alter table only public.events add constraint events_host_exclusive CHECK (company_id IS NULL OR host_name IS NULL);

-- events
alter table only public.events add constraint events_time_range_valid CHECK (event_end_time IS NULL OR event_time IS NOT NULL AND event_end_time > event_time);

-- link_clicks
alter table only public.link_clicks add constraint link_clicks_network_hash_format CHECK (network_hash IS NULL OR network_hash ~ '^[0-9a-f]{64}$'::text);

-- link_clicks
alter table only public.link_clicks add constraint link_clicks_visitor_hash_format CHECK (visitor_hash IS NULL OR visitor_hash ~ '^[0-9a-f]{64}$'::text);

-- post_comments
alter table only public.post_comments add constraint post_comments_content_length CHECK (length(btrim(content)) >= 1 AND length(btrim(content)) <= 2000);

-- posts
alter table only public.posts add constraint posts_category_check CHECK (category = ANY (ARRAY['free'::text, 'review'::text, 'meetup'::text, 'qna'::text]));

-- production_members
alter table only public.production_members add constraint production_members_member_type_check CHECK (member_type = ANY (ARRAY['cast'::text, 'staff'::text]));

-- productions
alter table only public.productions add constraint productions_status_check CHECK (status = ANY (ARRAY['upcoming'::text, 'ongoing'::text, 'completed'::text]));

-- reviews
alter table only public.reviews add constraint reviews_rating_check CHECK (rating >= 1 AND rating <= 5);

-- users
alter table only public.users add constraint users_role_check CHECK (role = ANY (ARRAY['super_admin'::text, 'company_admin'::text, 'artist'::text, 'user'::text]));

-- audition_applications
alter table only public.audition_applications add constraint audition_applications_audition_id_fkey FOREIGN KEY (audition_id) REFERENCES auditions(id) ON DELETE CASCADE;

-- audition_applications
alter table only public.audition_applications add constraint audition_applications_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- audition_comments
alter table only public.audition_comments add constraint audition_comments_audition_id_fkey FOREIGN KEY (audition_id) REFERENCES auditions(id) ON DELETE CASCADE;

-- audition_comments
alter table only public.audition_comments add constraint audition_comments_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- auditions
alter table only public.auditions add constraint auditions_company_id_fkey FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE;

-- auditions
alter table only public.auditions add constraint auditions_production_id_fkey FOREIGN KEY (production_id) REFERENCES productions(id);

-- bookmarks
alter table only public.bookmarks add constraint bookmarks_production_id_fkey FOREIGN KEY (production_id) REFERENCES productions(id) ON DELETE CASCADE;

-- bookmarks
alter table only public.bookmarks add constraint bookmarks_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- company_applications
alter table only public.company_applications add constraint company_applications_company_id_fkey FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE;

-- company_applications
alter table only public.company_applications add constraint company_applications_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- events
alter table only public.events add constraint events_company_id_fkey FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE;

-- link_clicks
alter table only public.link_clicks add constraint link_clicks_production_id_fkey FOREIGN KEY (production_id) REFERENCES productions(id) ON DELETE CASCADE;

-- notices
alter table only public.notices add constraint notices_author_id_fkey FOREIGN KEY (author_id) REFERENCES users(id);

-- notices
alter table only public.notices add constraint notices_company_id_fkey FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE;

-- notifications
alter table only public.notifications add constraint notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- performance_schedules
alter table only public.performance_schedules add constraint performance_schedules_production_id_fkey FOREIGN KEY (production_id) REFERENCES productions(id) ON DELETE CASCADE;

-- performances
alter table only public.performances add constraint performances_production_id_fkey FOREIGN KEY (production_id) REFERENCES productions(id) ON DELETE CASCADE;

-- post_comments
alter table only public.post_comments add constraint post_comments_author_id_fkey FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE;

-- post_comments
alter table only public.post_comments add constraint post_comments_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES post_comments(id) ON DELETE CASCADE;

-- post_comments
alter table only public.post_comments add constraint post_comments_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE;

-- post_likes
alter table only public.post_likes add constraint post_likes_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE;

-- post_likes
alter table only public.post_likes add constraint post_likes_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- posts
alter table only public.posts add constraint posts_author_id_fkey FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE;

-- production_members
alter table only public.production_members add constraint production_members_production_id_fkey FOREIGN KEY (production_id) REFERENCES productions(id) ON DELETE CASCADE;

-- production_members
alter table only public.production_members add constraint production_members_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- productions
alter table only public.productions add constraint productions_company_id_fkey FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE;

-- reviews
alter table only public.reviews add constraint reviews_production_id_fkey FOREIGN KEY (production_id) REFERENCES productions(id) ON DELETE CASCADE;

-- reviews
alter table only public.reviews add constraint reviews_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- users
alter table only public.users add constraint users_company_id_fkey FOREIGN KEY (company_id) REFERENCES companies(id);

-- users
alter table only public.users add constraint users_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- audition_applications
CREATE INDEX idx_audition_applications_user_id ON public.audition_applications USING btree (user_id);

-- audition_comments
CREATE INDEX idx_audition_comments_audition_id ON public.audition_comments USING btree (audition_id);

-- audition_comments
CREATE INDEX idx_audition_comments_user_id ON public.audition_comments USING btree (user_id);

-- auditions
CREATE INDEX idx_auditions_company_id ON public.auditions USING btree (company_id);

-- auditions
CREATE INDEX idx_auditions_production_id ON public.auditions USING btree (production_id);

-- bookmarks
CREATE INDEX idx_bookmarks_production_id ON public.bookmarks USING btree (production_id);

-- company_applications
CREATE INDEX idx_company_applications_company_id ON public.company_applications USING btree (company_id);

-- company_applications
CREATE UNIQUE INDEX company_applications_one_pending_per_company ON public.company_applications USING btree (user_id, company_id) WHERE (status = 'pending'::text);

-- events
CREATE INDEX idx_events_company_id ON public.events USING btree (company_id);

-- link_clicks
CREATE INDEX idx_link_clicks_clicked_at ON public.link_clicks USING btree (clicked_at);

-- link_clicks
CREATE INDEX idx_link_clicks_network_recent ON public.link_clicks USING btree (network_hash, clicked_at DESC) WHERE (network_hash IS NOT NULL);

-- link_clicks
CREATE INDEX idx_link_clicks_production_id ON public.link_clicks USING btree (production_id);

-- link_clicks
CREATE INDEX idx_link_clicks_visitor_recent ON public.link_clicks USING btree (production_id, click_type, visitor_hash, clicked_at DESC) WHERE (visitor_hash IS NOT NULL);

-- notices
CREATE INDEX idx_notices_author_id ON public.notices USING btree (author_id);

-- notices
CREATE INDEX idx_notices_company_id ON public.notices USING btree (company_id);

-- notifications
CREATE INDEX idx_notifications_user_id ON public.notifications USING btree (user_id);

-- performance_schedules
CREATE INDEX idx_performance_schedules_production_id ON public.performance_schedules USING btree (production_id);

-- performances
CREATE INDEX idx_performances_production_id ON public.performances USING btree (production_id);

-- post_comments
CREATE INDEX idx_post_comments_author_id ON public.post_comments USING btree (author_id);

-- post_comments
CREATE INDEX idx_post_comments_parent_id ON public.post_comments USING btree (parent_id);

-- post_comments
CREATE INDEX idx_post_comments_post ON public.post_comments USING btree (post_id) WHERE (is_deleted = false);

-- post_likes
CREATE INDEX idx_post_likes_post ON public.post_likes USING btree (post_id);

-- post_likes
CREATE INDEX idx_post_likes_user ON public.post_likes USING btree (user_id);

-- posts
CREATE INDEX idx_posts_author ON public.posts USING btree (author_id);

-- posts
CREATE INDEX idx_posts_category ON public.posts USING btree (category) WHERE (is_deleted = false);

-- posts
CREATE INDEX idx_posts_created_at ON public.posts USING btree (created_at DESC);

-- production_members
CREATE INDEX idx_production_members_user_id ON public.production_members USING btree (user_id);

-- productions
CREATE INDEX idx_productions_company_id ON public.productions USING btree (company_id);

-- reviews
CREATE INDEX idx_reviews_user_id ON public.reviews USING btree (user_id);

-- users
CREATE INDEX idx_users_company_id ON public.users USING btree (company_id);

-- enforce_privileged_user_columns
CREATE OR REPLACE FUNCTION public.enforce_privileged_user_columns()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_catalog'
AS $function$
begin
  if tg_op = 'INSERT' then
    -- JWT 없는 호출 = 가입 트리거(handle_new_user) 또는 service_role(서버 라우트)
    if auth.uid() is null or public.is_super_admin() then
      return new;
    end if;

    -- 본인이 자기 행을 직접 만드는 경우: 권한 컬럼은 기본값으로 강제한다.
    -- 예외를 던지지 않는 이유는, 정당한 복구 경로가 생기더라도 막히지 않게 하기 위함.
    new.role := 'user';
    new.company_id := null;
    return new;
  end if;

  -- UPDATE: 기존 동작 그대로
  if new.role is distinct from old.role
     or new.company_id is distinct from old.company_id then

    -- JWT가 없는 호출 = service_role(서버 라우트). 정당한 서버 사이드 변경으로 허용.
    -- 익명 사용자는 auth.uid()가 null이라 애초에 users_update_own RLS를 통과하지 못한다.
    if auth.uid() is null then
      return new;
    end if;

    if public.is_super_admin() then
      return new;
    end if;

    raise exception 'role/company_id는 운영자만 변경할 수 있습니다'
      using errcode = '42501';
  end if;

  return new;
end;
$function$
;

-- handle_events_updated_at
CREATE OR REPLACE FUNCTION public.handle_events_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_catalog'
AS $function$
begin
  new.updated_at = now();
  return new;
end;
$function$
;

-- handle_new_user
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_catalog'
AS $function$
BEGIN
  INSERT INTO public.users (id, email, name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', '이름없음'),
    'user'
  );
  RETURN NEW;
END;
$function$
;

-- increment_post_view
CREATE OR REPLACE FUNCTION public.increment_post_view(post_id uuid)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_catalog'
AS $function$
  UPDATE posts
  SET view_count = view_count + 1
  WHERE id = post_id AND is_deleted = FALSE;
$function$
;

-- is_super_admin
CREATE OR REPLACE FUNCTION public.is_super_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_catalog'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND role = 'super_admin'
  );
$function$
;

-- process_company_application
CREATE OR REPLACE FUNCTION public.process_company_application(p_application_id uuid, p_action text, p_actor_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  application_row public.company_applications%rowtype;
  affected_rows integer;
begin
  if p_action not in ('approve', 'reject') then
    raise exception 'invalid_action' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.users u
    where u.id = p_actor_id and u.role = 'super_admin'
  ) then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  select * into application_row
  from public.company_applications
  where id = p_application_id
  for update;

  if not found then
    raise exception 'application_not_found' using errcode = 'P0002';
  end if;
  if application_row.status <> 'pending' then
    raise exception 'application_already_processed' using errcode = 'P0001';
  end if;

  if p_action = 'approve' then
    update public.users
      set role = 'company_admin', company_id = application_row.company_id
    where id = application_row.user_id
      and company_id is null
      and role not in ('company_admin', 'super_admin');
    get diagnostics affected_rows = row_count;
    if affected_rows <> 1 then
      raise exception 'applicant_no_longer_eligible' using errcode = 'P0001';
    end if;
  end if;

  update public.company_applications
    set status = case when p_action = 'approve' then 'approved' else 'rejected' end
  where id = application_row.id;

  return case when p_action = 'approve' then 'approved' else 'rejected' end;
end;
$function$
;

-- record_ticket_click
CREATE OR REPLACE FUNCTION public.record_ticket_click(p_production_id uuid, p_visitor_hash text, p_network_hash text DEFAULT NULL::text)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  recorded_at timestamptz := clock_timestamp();
  recent_network_clicks integer;
begin
  if p_visitor_hash !~ '^[0-9a-f]{64}$'
     or (p_network_hash is not null and p_network_hash !~ '^[0-9a-f]{64}$') then
    raise exception 'invalid_tracking_hash' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(
      'ticket-visitor:' || p_production_id::text || ':' || p_visitor_hash,
      0
    )
  );

  if exists (
    select 1
    from public.link_clicks lc
    where lc.production_id = p_production_id
      and lc.click_type = 'ticket'
      and lc.visitor_hash = p_visitor_hash
      and lc.clicked_at >= recorded_at - interval '10 minutes'
  ) then
    return 'duplicate';
  end if;

  if p_network_hash is not null then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended('ticket-network:' || p_network_hash, 0)
    );

    select count(*) into recent_network_clicks
    from public.link_clicks lc
    where lc.network_hash = p_network_hash
      and lc.clicked_at >= recorded_at - interval '1 minute';

    if recent_network_clicks >= 60 then
      return 'rate_limited';
    end if;
  end if;

  insert into public.link_clicks (
    production_id,
    click_type,
    clicked_at,
    visitor_hash,
    network_hash
  )
  values (
    p_production_id,
    'ticket',
    recorded_at,
    p_visitor_hash,
    p_network_hash
  );

  return 'recorded';
end;
$function$
;

-- rls_auto_enable
CREATE OR REPLACE FUNCTION public.rls_auto_enable()
 RETURNS event_trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$function$
;

-- search_member_candidates
CREATE OR REPLACE FUNCTION public.search_member_candidates(p_query text)
 RETURNS TABLE(id uuid, name text, profile_image_url text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_catalog'
AS $function$
declare
  v_role text;
  v_q    text := btrim(coalesce(p_query, ''));
begin
  select u.role into v_role from public.users u where u.id = auth.uid();

  if v_role is null or v_role not in ('company_admin', 'super_admin') then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  if length(v_q) < 2 then
    return;
  end if;

  return query
  select u.id, u.name, u.profile_image_url
  from public.users u
  where case
          when v_q like '%@%' then u.email = v_q          -- 이메일은 정확 일치만
          else u.name ilike '%' || v_q || '%'             -- 이름은 부분 일치
        end
  limit 5;
end;
$function$
;

-- user_contacts
create or replace view public.user_contacts as
 SELECT id,
    email,
    phone
   FROM users u
  WHERE id = auth.uid() OR is_super_admin() OR (EXISTS ( SELECT 1
           FROM users me
          WHERE me.id = auth.uid() AND me.role = 'company_admin'::text AND me.company_id IS NOT NULL AND me.company_id = u.company_id)) OR (EXISTS ( SELECT 1
           FROM audition_applications aa
             JOIN auditions a ON a.id = aa.audition_id
             JOIN users me ON me.id = auth.uid()
          WHERE aa.user_id = u.id AND me.role = 'company_admin'::text AND me.company_id IS NOT NULL AND a.company_id = me.company_id));;

-- audition_applications
alter table public.audition_applications enable row level security;

-- audition_comments
alter table public.audition_comments enable row level security;

-- auditions
alter table public.auditions enable row level security;

-- bookmarks
alter table public.bookmarks enable row level security;

-- cities
alter table public.cities enable row level security;

-- companies
alter table public.companies enable row level security;

-- company_applications
alter table public.company_applications enable row level security;

-- events
alter table public.events enable row level security;

-- link_clicks
alter table public.link_clicks enable row level security;

-- notices
alter table public.notices enable row level security;

-- notifications
alter table public.notifications enable row level security;

-- performance_schedules
alter table public.performance_schedules enable row level security;

-- performances
alter table public.performances enable row level security;

-- post_comments
alter table public.post_comments enable row level security;

-- post_likes
alter table public.post_likes enable row level security;

-- posts
alter table public.posts enable row level security;

-- production_members
alter table public.production_members enable row level security;

-- productions
alter table public.productions enable row level security;

-- reviews
alter table public.reviews enable row level security;

-- users
alter table public.users enable row level security;

-- audition_applications
create policy applications_admin_update on public.audition_applications as PERMISSIVE for update to public
using ((audition_id IN ( SELECT a.id
   FROM (auditions a
     JOIN users u ON ((u.company_id = a.company_id)))
  WHERE ((u.id = auth.uid()) AND (u.role = ANY (ARRAY['company_admin'::text, 'super_admin'::text]))))));

-- audition_applications
create policy applications_company_admin_read on public.audition_applications as PERMISSIVE for select to public
using ((audition_id IN ( SELECT a.id
   FROM (auditions a
     JOIN users u ON ((u.company_id = a.company_id)))
  WHERE ((u.id = auth.uid()) AND (u.role = ANY (ARRAY['company_admin'::text, 'super_admin'::text]))))));

-- audition_applications
create policy applications_insert_auth on public.audition_applications as PERMISSIVE for insert to public
with check ((auth.uid() = user_id));

-- audition_applications
create policy applications_read_own on public.audition_applications as PERMISSIVE for select to public
using ((auth.uid() = user_id));

-- audition_comments
create policy "누구나 조회 가능" on public.audition_comments as PERMISSIVE for select to public
using (true);

-- audition_comments
create policy "로그인 사용자 작성 가능" on public.audition_comments as PERMISSIVE for insert to public
with check ((auth.uid() = user_id));

-- audition_comments
create policy "본인 댓글 삭제 가능" on public.audition_comments as PERMISSIVE for delete to public
using ((auth.uid() = user_id));

-- audition_comments
create policy "본인 댓글 수정 가능" on public.audition_comments as PERMISSIVE for update to public
using ((auth.uid() = user_id));

-- auditions
create policy auditions_delete_managers on public.auditions as PERMISSIVE for delete to authenticated
using ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = auditions.company_id)))))));

-- auditions
create policy auditions_insert_managers on public.auditions as PERMISSIVE for insert to authenticated
with check ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = auditions.company_id)))))));

-- auditions
create policy auditions_read_anon on public.auditions as PERMISSIVE for select to anon
using ((is_published IS TRUE));

-- auditions
create policy auditions_read_authenticated on public.auditions as PERMISSIVE for select to authenticated
using (((is_published IS TRUE) OR (EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = auditions.company_id))))))));

-- auditions
create policy auditions_update_managers on public.auditions as PERMISSIVE for update to authenticated
using ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = auditions.company_id)))))))
with check ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = auditions.company_id)))))));

-- bookmarks
create policy bookmarks_delete_own on public.bookmarks as PERMISSIVE for delete to public
using ((auth.uid() = user_id));

-- bookmarks
create policy bookmarks_insert_auth on public.bookmarks as PERMISSIVE for insert to public
with check ((auth.uid() = user_id));

-- bookmarks
create policy bookmarks_read_own on public.bookmarks as PERMISSIVE for select to public
using ((auth.uid() = user_id));

-- cities
create policy admin_delete on public.cities as PERMISSIVE for delete to authenticated
using ((EXISTS ( SELECT 1
   FROM users
  WHERE ((users.id = auth.uid()) AND (users.role = 'super_admin'::text)))));

-- cities
create policy admin_insert on public.cities as PERMISSIVE for insert to authenticated
with check ((EXISTS ( SELECT 1
   FROM users
  WHERE ((users.id = auth.uid()) AND (users.role = 'super_admin'::text)))));

-- cities
create policy anyone_read on public.cities as PERMISSIVE for select to public
using (true);

-- companies
create policy companies_delete_super_admin on public.companies as PERMISSIVE for delete to authenticated
using ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND (u.role = 'super_admin'::text)))));

-- companies
create policy companies_insert_super_admin on public.companies as PERMISSIVE for insert to authenticated
with check ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND (u.role = 'super_admin'::text)))));

-- companies
create policy companies_read_anon on public.companies as PERMISSIVE for select to anon
using ((is_active IS TRUE));

-- companies
create policy companies_read_authenticated on public.companies as PERMISSIVE for select to authenticated
using (((is_active IS TRUE) OR (EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = ANY (ARRAY['company_admin'::text, 'company_member'::text])) AND (u.company_id = companies.id))))))));

-- companies
create policy companies_update_managers on public.companies as PERMISSIVE for update to authenticated
using ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = ANY (ARRAY['company_admin'::text, 'company_member'::text])) AND (u.company_id = companies.id)))))))
with check ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = ANY (ARRAY['company_admin'::text, 'company_member'::text])) AND (u.company_id = companies.id)))))));

-- company_applications
create policy admin_all on public.company_applications as PERMISSIVE for all to public
using ((EXISTS ( SELECT 1
   FROM users
  WHERE ((users.id = auth.uid()) AND (users.role = 'super_admin'::text)))));

-- company_applications
create policy users_insert_own on public.company_applications as PERMISSIVE for insert to public
with check ((auth.uid() = user_id));

-- company_applications
create policy users_select_own on public.company_applications as PERMISSIVE for select to public
using ((auth.uid() = user_id));

-- events
create policy events_delete_managers on public.events as PERMISSIVE for delete to authenticated
using ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = events.company_id)))))));

-- events
create policy events_insert_managers on public.events as PERMISSIVE for insert to authenticated
with check ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = events.company_id)))))));

-- events
create policy events_read_anon on public.events as PERMISSIVE for select to anon
using ((is_published IS TRUE));

-- events
create policy events_read_authenticated on public.events as PERMISSIVE for select to authenticated
using (((is_published IS TRUE) OR (EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = events.company_id))))))));

-- events
create policy events_update_managers on public.events as PERMISSIVE for update to authenticated
using ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = events.company_id)))))))
with check ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = events.company_id)))))));

-- link_clicks
create policy "Admins can view production clicks" on public.link_clicks as PERMISSIVE for select to public
using (((EXISTS ( SELECT 1
   FROM users
  WHERE ((users.id = auth.uid()) AND (users.role = 'super_admin'::text)))) OR (EXISTS ( SELECT 1
   FROM ((productions p
     JOIN companies c ON ((p.company_id = c.id)))
     JOIN users u ON ((u.company_id = c.id)))
  WHERE ((p.id = link_clicks.production_id) AND (u.id = auth.uid()) AND (u.role = 'company_admin'::text))))));

-- notices
create policy notices_company_admin on public.notices as PERMISSIVE for all to public
using ((company_id IN ( SELECT users.company_id
   FROM users
  WHERE ((users.id = auth.uid()) AND (users.role = ANY (ARRAY['company_admin'::text, 'super_admin'::text]))))));

-- notices
create policy notices_public_read on public.notices as PERMISSIVE for select to public
using (true);

-- notices
create policy notices_super_admin_all on public.notices as PERMISSIVE for all to public
using (is_super_admin())
with check (is_super_admin());

-- notifications
create policy "본인 알림 수정" on public.notifications as PERMISSIVE for update to public
using ((auth.uid() = user_id));

-- notifications
create policy "본인 알림 조회" on public.notifications as PERMISSIVE for select to public
using ((auth.uid() = user_id));

-- notifications
create policy "인증 유저 알림 생성" on public.notifications as PERMISSIVE for insert to public
with check ((auth.role() = 'authenticated'::text));

-- performance_schedules
create policy "Anyone can view schedules" on public.performance_schedules as PERMISSIVE for select to public
using (true);

-- performance_schedules
create policy "Company admin can delete schedules" on public.performance_schedules as PERMISSIVE for delete to public
using (((( SELECT users.role
   FROM users
  WHERE (users.id = auth.uid())) = 'super_admin'::text) OR (EXISTS ( SELECT 1
   FROM (productions p
     JOIN users u ON ((u.company_id = p.company_id)))
  WHERE ((p.id = performance_schedules.production_id) AND (u.id = auth.uid()) AND (u.role = 'company_admin'::text))))));

-- performance_schedules
create policy "Company admin can insert schedules" on public.performance_schedules as PERMISSIVE for insert to public
with check (((( SELECT users.role
   FROM users
  WHERE (users.id = auth.uid())) = 'super_admin'::text) OR (EXISTS ( SELECT 1
   FROM (productions p
     JOIN users u ON ((u.company_id = p.company_id)))
  WHERE ((p.id = performance_schedules.production_id) AND (u.id = auth.uid()) AND (u.role = 'company_admin'::text))))));

-- performance_schedules
create policy "Company admin can update schedules" on public.performance_schedules as PERMISSIVE for update to public
using (((( SELECT users.role
   FROM users
  WHERE (users.id = auth.uid())) = 'super_admin'::text) OR (EXISTS ( SELECT 1
   FROM (productions p
     JOIN users u ON ((u.company_id = p.company_id)))
  WHERE ((p.id = performance_schedules.production_id) AND (u.id = auth.uid()) AND (u.role = 'company_admin'::text))))));

-- performances
create policy performances_admin_manage on public.performances as PERMISSIVE for all to public
using ((EXISTS ( SELECT 1
   FROM users
  WHERE ((users.id = auth.uid()) AND (users.role = ANY (ARRAY['company_admin'::text, 'super_admin'::text]))))));

-- performances
create policy performances_public_read on public.performances as PERMISSIVE for select to public
using (true);

-- post_comments
create policy comments_delete_own on public.post_comments as PERMISSIVE for delete to authenticated
using ((auth.uid() = author_id));

-- post_comments
create policy comments_insert_auth on public.post_comments as PERMISSIVE for insert to authenticated
with check ((auth.uid() = author_id));

-- post_comments
create policy comments_select_public on public.post_comments as PERMISSIVE for select to public
using ((is_deleted = false));

-- post_comments
create policy comments_update_own on public.post_comments as PERMISSIVE for update to public
using ((auth.uid() = author_id))
with check ((auth.uid() = author_id));

-- post_likes
create policy likes_delete_own on public.post_likes as PERMISSIVE for delete to authenticated
using ((auth.uid() = user_id));

-- post_likes
create policy likes_insert_auth on public.post_likes as PERMISSIVE for insert to authenticated
with check ((auth.uid() = user_id));

-- post_likes
create policy likes_select_public on public.post_likes as PERMISSIVE for select to public
using (true);

-- posts
create policy posts_delete_own on public.posts as PERMISSIVE for delete to authenticated
using ((auth.uid() = author_id));

-- posts
create policy posts_insert_auth on public.posts as PERMISSIVE for insert to authenticated
with check ((auth.uid() = author_id));

-- posts
create policy posts_pin_admin on public.posts as PERMISSIVE for update to authenticated
using ((EXISTS ( SELECT 1
   FROM users
  WHERE ((users.id = auth.uid()) AND (users.role = 'super_admin'::text)))));

-- posts
create policy posts_select_public on public.posts as PERMISSIVE for select to public
using ((is_deleted = false));

-- posts
create policy posts_update_own on public.posts as PERMISSIVE for update to public
using ((auth.uid() = author_id))
with check ((auth.uid() = author_id));

-- production_members
create policy production_members_admin_only on public.production_members as PERMISSIVE for all to public
using ((EXISTS ( SELECT 1
   FROM users
  WHERE ((users.id = auth.uid()) AND (users.role = ANY (ARRAY['company_admin'::text, 'super_admin'::text]))))));

-- production_members
create policy production_members_public_read on public.production_members as PERMISSIVE for select to public
using (true);

-- productions
create policy productions_delete_managers on public.productions as PERMISSIVE for delete to authenticated
using ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = productions.company_id)))))));

-- productions
create policy productions_insert_managers on public.productions as PERMISSIVE for insert to authenticated
with check ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = productions.company_id)))))));

-- productions
create policy productions_read_anon on public.productions as PERMISSIVE for select to anon
using ((is_published IS TRUE));

-- productions
create policy productions_read_authenticated on public.productions as PERMISSIVE for select to authenticated
using (((is_published IS TRUE) OR (EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = productions.company_id))))))));

-- productions
create policy productions_update_managers on public.productions as PERMISSIVE for update to authenticated
using ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = productions.company_id)))))))
with check ((EXISTS ( SELECT 1
   FROM users u
  WHERE ((u.id = ( SELECT auth.uid() AS uid)) AND ((u.role = 'super_admin'::text) OR ((u.role = 'company_admin'::text) AND (u.company_id = productions.company_id)))))));

-- reviews
create policy reviews_insert_auth on public.reviews as PERMISSIVE for insert to public
with check ((auth.uid() = user_id));

-- reviews
create policy reviews_public_read on public.reviews as PERMISSIVE for select to public
using ((is_deleted = false));

-- reviews
create policy reviews_update_own on public.reviews as PERMISSIVE for update to public
using ((auth.uid() = user_id));

-- users
create policy users_insert_own on public.users as PERMISSIVE for insert to public
with check ((auth.uid() = id));

-- users
create policy users_public_read on public.users as PERMISSIVE for select to public
using (true);

-- users
create policy users_super_admin_all on public.users as PERMISSIVE for all to public
using (is_super_admin());

-- users
create policy users_update_own on public.users as PERMISSIVE for update to public
using ((auth.uid() = id));

-- events
CREATE TRIGGER events_updated_at BEFORE UPDATE ON events FOR EACH ROW EXECUTE FUNCTION handle_events_updated_at();

-- users
CREATE TRIGGER enforce_privileged_user_columns BEFORE INSERT OR UPDATE ON users FOR EACH ROW EXECUTE FUNCTION enforce_privileged_user_columns();

-- audition_applications
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.audition_applications to anon;

-- audition_applications
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.audition_applications to authenticated;

-- audition_applications
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.audition_applications to service_role;

-- audition_comments
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.audition_comments to anon;

-- audition_comments
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.audition_comments to authenticated;

-- audition_comments
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.audition_comments to service_role;

-- auditions
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.auditions to anon;

-- auditions
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.auditions to authenticated;

-- auditions
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.auditions to service_role;

-- bookmarks
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.bookmarks to anon;

-- bookmarks
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.bookmarks to authenticated;

-- bookmarks
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.bookmarks to service_role;

-- cities
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.cities to anon;

-- cities
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.cities to authenticated;

-- cities
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.cities to service_role;

-- companies
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.companies to anon;

-- companies
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.companies to authenticated;

-- companies
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.companies to service_role;

-- company_applications
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.company_applications to anon;

-- company_applications
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.company_applications to authenticated;

-- company_applications
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.company_applications to service_role;

-- events
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.events to anon;

-- events
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.events to authenticated;

-- events
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.events to service_role;

-- link_clicks
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.link_clicks to service_role;

-- link_clicks
grant REFERENCES, SELECT, TRIGGER on table public.link_clicks to authenticated;

-- link_clicks
grant REFERENCES, TRIGGER on table public.link_clicks to anon;

-- notices
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.notices to anon;

-- notices
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.notices to authenticated;

-- notices
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.notices to service_role;

-- notifications
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.notifications to anon;

-- notifications
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.notifications to authenticated;

-- notifications
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.notifications to service_role;

-- performance_schedules
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.performance_schedules to anon;

-- performance_schedules
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.performance_schedules to authenticated;

-- performance_schedules
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.performance_schedules to service_role;

-- performances
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.performances to anon;

-- performances
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.performances to authenticated;

-- performances
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.performances to service_role;

-- post_comments
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE on table public.post_comments to anon;

-- post_comments
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE on table public.post_comments to authenticated;

-- post_comments
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.post_comments to service_role;

-- post_likes
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.post_likes to anon;

-- post_likes
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.post_likes to authenticated;

-- post_likes
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.post_likes to service_role;

-- posts
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE on table public.posts to anon;

-- posts
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE on table public.posts to authenticated;

-- posts
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.posts to service_role;

-- production_members
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.production_members to anon;

-- production_members
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.production_members to authenticated;

-- production_members
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.production_members to service_role;

-- productions
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.productions to anon;

-- productions
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.productions to authenticated;

-- productions
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.productions to service_role;

-- reviews
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.reviews to anon;

-- reviews
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.reviews to authenticated;

-- reviews
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.reviews to service_role;

-- user_contacts
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.user_contacts to authenticated;

-- user_contacts
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.user_contacts to service_role;

-- users
grant DELETE, INSERT, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE on table public.users to service_role;

-- users
grant DELETE, INSERT, REFERENCES, TRIGGER, TRUNCATE, UPDATE on table public.users to anon;

-- users
grant DELETE, INSERT, REFERENCES, TRIGGER, TRUNCATE, UPDATE on table public.users to authenticated;

-- post_comments
grant UPDATE (content) on table public.post_comments to authenticated;

-- posts
grant UPDATE (category, title, content, updated_at) on table public.posts to authenticated;

-- users
grant SELECT (id, name, profile_image_url, is_artist_public) on table public.users to anon;

-- users
grant SELECT (id, name, role, profile_image_url, bio, instagram_url, website_url, company_id, created_at, updated_at, is_artist_public, portfolio_urls, specialty) on table public.users to authenticated;

-- PostgreSQL grants EXECUTE on new functions to PUBLIC by default. Remove that
-- implicit access before restoring the explicit production ACLs below.
revoke all on all functions in schema public from public, anon, authenticated;

-- enforce_privileged_user_columns
grant execute on function public.enforce_privileged_user_columns() to service_role;

-- handle_events_updated_at
grant execute on function public.handle_events_updated_at() to anon;

-- handle_events_updated_at
grant execute on function public.handle_events_updated_at() to authenticated;

-- handle_events_updated_at
grant execute on function public.handle_events_updated_at() to public;

-- handle_events_updated_at
grant execute on function public.handle_events_updated_at() to service_role;

-- handle_new_user
grant execute on function public.handle_new_user() to service_role;

-- increment_post_view
grant execute on function public.increment_post_view(post_id uuid) to anon;

-- increment_post_view
grant execute on function public.increment_post_view(post_id uuid) to authenticated;

-- increment_post_view
grant execute on function public.increment_post_view(post_id uuid) to public;

-- increment_post_view
grant execute on function public.increment_post_view(post_id uuid) to service_role;

-- is_super_admin
grant execute on function public.is_super_admin() to anon;

-- is_super_admin
grant execute on function public.is_super_admin() to authenticated;

-- is_super_admin
grant execute on function public.is_super_admin() to public;

-- is_super_admin
grant execute on function public.is_super_admin() to service_role;

-- process_company_application
grant execute on function public.process_company_application(p_application_id uuid, p_action text, p_actor_id uuid) to service_role;

-- record_ticket_click
grant execute on function public.record_ticket_click(p_production_id uuid, p_visitor_hash text, p_network_hash text) to service_role;

-- rls_auto_enable
grant execute on function public.rls_auto_enable() to service_role;

-- search_member_candidates
grant execute on function public.search_member_candidates(p_query text) to authenticated;

-- search_member_candidates
grant execute on function public.search_member_candidates(p_query text) to service_role;

-- Storage authorization helper. This schema is intentionally outside the Data API.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.can_insert_company_asset(
  p_bucket_id text,
  p_object_name text
)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  caller_role text;
  caller_company_id uuid;
  folders text[];
  object_file_name text;
begin
  select u.role, u.company_id
    into caller_role, caller_company_id
  from public.users u
  where u.id = (select auth.uid());

  if caller_role = 'super_admin' then
    return p_bucket_id in ('companies', 'productions', 'events');
  end if;

  if caller_role <> 'company_admin' or caller_company_id is null then
    return false;
  end if;

  folders := storage.foldername(p_object_name);
  object_file_name := storage.filename(p_object_name);

  if p_bucket_id = 'companies' then
    return folders[1] = 'logos'
      and split_part(object_file_name, '_', 1) = caller_company_id::text;
  end if;

  if p_bucket_id = 'productions' then
    return folders[1] in ('posters', 'pamphlets', 'qrcodes')
      and folders[2] = caller_company_id::text;
  end if;

  if p_bucket_id = 'events' then
    return folders[1] = 'posters'
      and folders[2] = caller_company_id::text;
  end if;

  return false;
end;
$$;

revoke all on function private.can_insert_company_asset(text, text) from public;
grant execute on function private.can_insert_company_asset(text, text) to authenticated;

-- Auth user provisioning is owned by this application, unlike Supabase's platform triggers.
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Automatically enable RLS for application tables created later.
drop event trigger if exists ensure_rls;
create event trigger ensure_rls
  on ddl_command_end
  when tag in ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
  execute function public.rls_auto_enable();

-- Public buckets expose published media, while writes remain policy-controlled.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('companies', 'companies', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('events', 'events', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('productions', 'productions', true, null, null),
  ('theatre-platform', 'theatre-platform', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('user-media', 'user-media', true, null, null)
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Authenticated users can upload" on storage.objects;
drop policy if exists company_assets_insert on storage.objects;
drop policy if exists company_assets_update on storage.objects;
drop policy if exists user_media_delete_own on storage.objects;

create policy "Authenticated users can upload"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'user-media');

create policy company_assets_insert
  on storage.objects for insert to authenticated
  with check (private.can_insert_company_asset(bucket_id, name));

create policy user_media_delete_own
  on storage.objects for delete to authenticated
  using (bucket_id = 'user-media' and owner_id = (select auth.uid())::text);
