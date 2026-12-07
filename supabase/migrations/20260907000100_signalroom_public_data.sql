-- Signalroom: real public-source tracking and honest observed-growth data.
-- The launch source is YouTube. Do not add a scraper for other platforms here:
-- add a collector only after there is a supported, compliant API integration.

begin;

create extension if not exists pgcrypto;

-- One private profile for each Supabase Auth user.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_display_name_length check (
    display_name is null or char_length(display_name) <= 120
  )
);

create or replace function public.signalroom_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
      nullif(split_part(new.email, '@', 1), '')
    ),
    nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- The Signalroom-prefixed name avoids replacing an unrelated Auth trigger.
drop trigger if exists signalroom_on_auth_user_created on auth.users;
create trigger signalroom_on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.signalroom_handle_new_user();

create or replace function public.signalroom_set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- This is the app-facing bookmark table. It deliberately uses simple field
-- names (`user_id`, `video_id`, `source`, `source_url`) so API routes can use it
-- directly. `source = youtube` is enforced for launch because only YouTube has
-- a compliant, server-side statistics collector in this project.
create table if not exists public.tracked_videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  source text not null default 'youtube',
  video_id text not null,
  source_url text not null,
  title text not null,
  channel_id text,
  channel_title text,
  thumbnail_url text,
  published_at timestamptz,
  notes text,
  genres text[] not null default '{}',
  tags text[] not null default '{}',
  metadata jsonb not null default '{}'::jsonb,
  is_archived boolean not null default false,
  availability text not null default 'unknown',
  last_checked_at timestamptz,
  last_snapshot_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tracked_videos_source_check check (source = 'youtube'),
  constraint tracked_videos_video_id_check check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  constraint tracked_videos_url_check check (source_url ~* '^https?://'),
  constraint tracked_videos_title_check check (char_length(trim(title)) between 1 and 500),
  constraint tracked_videos_metadata_object_check check (jsonb_typeof(metadata) = 'object'),
  constraint tracked_videos_availability_check check (
    availability in ('unknown', 'available', 'missing')
  ),
  constraint tracked_videos_user_video_key unique (user_id, video_id)
);

create index if not exists tracked_videos_user_updated_idx
  on public.tracked_videos (user_id, updated_at desc);
create index if not exists tracked_videos_active_source_video_idx
  on public.tracked_videos (source, video_id)
  where is_archived = false;

create trigger tracked_videos_set_updated_at
  before update on public.tracked_videos
  for each row execute procedure public.signalroom_set_updated_at();

-- One canonical public observation per video per UTC day. A single source video
-- can be tracked by many people, but the server calls YouTube only once.
-- `captured_at` is the actual collection moment used by the UI's evidence math;
-- `captured_on` gives the daily job a stable idempotency key.
create table if not exists public.video_snapshots (
  id uuid primary key default gen_random_uuid(),
  source text not null default 'youtube',
  video_id text not null,
  captured_at timestamptz not null default now(),
  captured_on date not null default ((now() at time zone 'utc')::date),
  view_count bigint not null,
  like_count bigint,
  comment_count bigint,
  title text,
  channel_id text,
  channel_title text,
  published_at timestamptz,
  raw_statistics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint video_snapshots_source_check check (source = 'youtube'),
  constraint video_snapshots_video_id_check check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  constraint video_snapshots_view_count_check check (view_count >= 0),
  constraint video_snapshots_like_count_check check (like_count is null or like_count >= 0),
  constraint video_snapshots_comment_count_check check (comment_count is null or comment_count >= 0),
  constraint video_snapshots_raw_statistics_object_check check (
    jsonb_typeof(raw_statistics) = 'object'
  ),
  constraint video_snapshots_source_video_day_key unique (source, video_id, captured_on)
);

create index if not exists video_snapshots_source_video_captured_at_idx
  on public.video_snapshots (source, video_id, captured_at desc);

-- Materialized daily comparisons. First observations intentionally have NULL
-- deltas. If a job misses a day, the next row compares with the last actual
-- snapshot instead of fabricating a day-over-day value.
create table if not exists public.daily_growth_metrics (
  id uuid primary key default gen_random_uuid(),
  tracked_video_id uuid not null references public.tracked_videos(id) on delete cascade,
  snapshot_id uuid not null references public.video_snapshots(id) on delete cascade,
  previous_snapshot_id uuid references public.video_snapshots(id) on delete set null,
  captured_on date not null,
  view_count bigint not null,
  previous_view_count bigint,
  views_delta bigint,
  views_growth_percent numeric(14, 4),
  like_count bigint,
  previous_like_count bigint,
  likes_delta bigint,
  comment_count bigint,
  previous_comment_count bigint,
  comments_delta bigint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint daily_growth_metrics_view_count_check check (view_count >= 0),
  constraint daily_growth_metrics_like_count_check check (like_count is null or like_count >= 0),
  constraint daily_growth_metrics_comment_count_check check (comment_count is null or comment_count >= 0),
  constraint daily_growth_metrics_video_day_key unique (tracked_video_id, captured_on)
);

create index if not exists daily_growth_metrics_video_date_idx
  on public.daily_growth_metrics (tracked_video_id, captured_on desc);

create trigger daily_growth_metrics_set_updated_at
  before update on public.daily_growth_metrics
  for each row execute procedure public.signalroom_set_updated_at();

-- Private operational audit history for the scheduled collector.
create table if not exists public.youtube_snapshot_runs (
  id uuid primary key default gen_random_uuid(),
  captured_on date not null unique,
  status text not null default 'running',
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  unique_videos_requested integer not null default 0,
  snapshots_written integer not null default 0,
  growth_rows_written integer not null default 0,
  missing_videos integer not null default 0,
  error_message text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint youtube_snapshot_runs_status_check check (status in ('running', 'completed', 'failed')),
  constraint youtube_snapshot_runs_counts_check check (
    unique_videos_requested >= 0 and snapshots_written >= 0
    and growth_rows_written >= 0 and missing_videos >= 0
  ),
  constraint youtube_snapshot_runs_details_object_check check (jsonb_typeof(details) = 'object')
);

create trigger youtube_snapshot_runs_set_updated_at
  before update on public.youtube_snapshot_runs
  for each row execute procedure public.signalroom_set_updated_at();

-- Service-role-only materialization after a run. `p_captured_on` is the UTC
-- date, even though `captured_at` retains the exact collection timestamp.
create or replace function public.refresh_daily_growth_metrics(
  p_captured_on date,
  p_source text default 'youtube'
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_rows_written integer := 0;
begin
  with calculated as (
    select
      tracked.id as tracked_video_id,
      current_snapshot.id as snapshot_id,
      previous_snapshot.id as previous_snapshot_id,
      current_snapshot.captured_on,
      current_snapshot.view_count,
      previous_snapshot.view_count as previous_view_count,
      case when previous_snapshot.id is null then null
        else current_snapshot.view_count - previous_snapshot.view_count end as views_delta,
      case when previous_snapshot.view_count > 0 then round(
        ((current_snapshot.view_count - previous_snapshot.view_count)::numeric
          / previous_snapshot.view_count::numeric) * 100,
        4
      ) else null end as views_growth_percent,
      current_snapshot.like_count,
      previous_snapshot.like_count as previous_like_count,
      case when previous_snapshot.like_count is null or current_snapshot.like_count is null then null
        else current_snapshot.like_count - previous_snapshot.like_count end as likes_delta,
      current_snapshot.comment_count,
      previous_snapshot.comment_count as previous_comment_count,
      case when previous_snapshot.comment_count is null or current_snapshot.comment_count is null then null
        else current_snapshot.comment_count - previous_snapshot.comment_count end as comments_delta
    from public.tracked_videos as tracked
    join public.video_snapshots as current_snapshot
      on current_snapshot.source = tracked.source
      and current_snapshot.video_id = tracked.video_id
      and current_snapshot.captured_on = p_captured_on
    left join lateral (
      select prior.*
      from public.video_snapshots as prior
      where prior.source = tracked.source
        and prior.video_id = tracked.video_id
        and prior.captured_on < p_captured_on
      order by prior.captured_on desc, prior.captured_at desc
      limit 1
    ) as previous_snapshot on true
    where tracked.source = p_source and tracked.is_archived = false
  )
  insert into public.daily_growth_metrics (
    tracked_video_id, snapshot_id, previous_snapshot_id, captured_on,
    view_count, previous_view_count, views_delta, views_growth_percent,
    like_count, previous_like_count, likes_delta,
    comment_count, previous_comment_count, comments_delta
  )
  select
    tracked_video_id, snapshot_id, previous_snapshot_id, captured_on,
    view_count, previous_view_count, views_delta, views_growth_percent,
    like_count, previous_like_count, likes_delta,
    comment_count, previous_comment_count, comments_delta
  from calculated
  on conflict (tracked_video_id, captured_on) do update set
    snapshot_id = excluded.snapshot_id,
    previous_snapshot_id = excluded.previous_snapshot_id,
    view_count = excluded.view_count,
    previous_view_count = excluded.previous_view_count,
    views_delta = excluded.views_delta,
    views_growth_percent = excluded.views_growth_percent,
    like_count = excluded.like_count,
    previous_like_count = excluded.previous_like_count,
    likes_delta = excluded.likes_delta,
    comment_count = excluded.comment_count,
    previous_comment_count = excluded.previous_comment_count,
    comments_delta = excluded.comments_delta,
    updated_at = now();

  get diagnostics v_rows_written = row_count;
  return v_rows_written;
end;
$$;

revoke all on function public.refresh_daily_growth_metrics(date, text) from public;
grant execute on function public.refresh_daily_growth_metrics(date, text) to service_role;

-- Row-level security: users never see someone else's saved research.
alter table public.profiles enable row level security;
alter table public.tracked_videos enable row level security;
alter table public.video_snapshots enable row level security;
alter table public.daily_growth_metrics enable row level security;
alter table public.youtube_snapshot_runs enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select to authenticated using (id = auth.uid());
create policy "Users can create their own profile"
  on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "Users can read their own tracked videos"
  on public.tracked_videos for select to authenticated using (user_id = auth.uid());
create policy "Users can track their own videos"
  on public.tracked_videos for insert to authenticated with check (user_id = auth.uid());
create policy "Users can update their own tracked videos"
  on public.tracked_videos for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "Users can delete their own tracked videos"
  on public.tracked_videos for delete to authenticated using (user_id = auth.uid());

-- Default is private. Do not create an `using (true)` public snapshot policy
-- unless product configuration explicitly permits exposing raw public history.
create policy "Users can read snapshots for tracked videos"
  on public.video_snapshots for select to authenticated
  using (
    exists (
      select 1 from public.tracked_videos as tracked
      where tracked.user_id = auth.uid()
        and tracked.source = video_snapshots.source
        and tracked.video_id = video_snapshots.video_id
    )
  );

create policy "Users can read growth for tracked videos"
  on public.daily_growth_metrics for select to authenticated
  using (
    exists (
      select 1 from public.tracked_videos as tracked
      where tracked.id = daily_growth_metrics.tracked_video_id
        and tracked.user_id = auth.uid()
    )
  );

revoke all on public.profiles from anon;
revoke all on public.tracked_videos from anon;
revoke all on public.video_snapshots from anon;
revoke all on public.daily_growth_metrics from anon;
revoke all on public.youtube_snapshot_runs from anon;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.tracked_videos to authenticated;
grant select on public.video_snapshots to authenticated;
grant select on public.daily_growth_metrics to authenticated;
grant all privileges on public.profiles to service_role;
grant all privileges on public.tracked_videos to service_role;
grant all privileges on public.video_snapshots to service_role;
grant all privileges on public.daily_growth_metrics to service_role;
grant all privileges on public.youtube_snapshot_runs to service_role;

comment on table public.tracked_videos is
  'User-owned public YouTube examples to study. These are not rights, royalties, or proof of quality.';
comment on table public.video_snapshots is
  'An exact public metric observation of a YouTube video at captured_at; daily key captured_on is UTC.';
comment on table public.daily_growth_metrics is
  'Stored comparison with a prior real observation; not a forecast or a recommendation score.';

commit;
