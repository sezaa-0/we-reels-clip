-- WE REELS initial schema (production)
-- Run in the Supabase SQL editor. Safe to re-run after dropping public tables.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'creator'
    check (role in ('creator', 'artist', 'admin')),
  full_name text,
  avatar_url text,
  phone_number text,
  bank_details jsonb not null default '{}'::jsonb
    check (jsonb_typeof(bank_details) = 'object'),
  created_at timestamptz not null default now()
);

create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  platform text not null check (platform in ('tiktok', 'reels', 'facebook')),
  page_url text not null,
  page_handle text not null,
  bio_verification_code text not null,
  is_verified boolean not null default false,
  proof_url text,
  created_at timestamptz not null default now(),
  unique (platform, page_handle)
);

create table if not exists public.songs (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  genre text not null default 'General',
  cover_art_url text,
  snippet_audio_url text not null,
  acrcloud_id text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  song_id uuid not null references public.songs (id) on delete cascade,
  package_type text not null
    check (package_type in ('basic', 'trending', 'viral')),
  cpm_rate numeric(12, 4) not null check (cpm_rate >= 0),
  total_budget numeric(14, 2) not null check (total_budget > 0),
  remaining_budget numeric(14, 2) not null
    check (remaining_budget >= 0 and remaining_budget <= total_budget),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles (id) on delete cascade,
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  page_id uuid not null references public.pages (id) on delete restrict,
  video_url text not null,
  verified_views bigint not null default 0 check (verified_views >= 0),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'hold', 'rejected')),
  created_at timestamptz not null default now(),
  unique (campaign_id, video_url)
);

create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles (id) on delete cascade,
  amount numeric(14, 2) not null check (amount > 0),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'rejected')),
  created_at timestamptz not null default now()
);

-- Additive columns for environments that already ran an earlier draft.
alter table public.pages add column if not exists proof_url text;
do $$
begin
  alter table public.pages drop constraint if exists pages_platform_check;
  alter table public.pages
    add constraint pages_platform_check
    check (platform in ('tiktok', 'reels', 'facebook'));
exception
  when others then null;
end $$;

create index if not exists pages_user_id_idx on public.pages (user_id);
create index if not exists pages_verified_idx on public.pages (is_verified);
create index if not exists songs_artist_id_idx on public.songs (artist_id);
create index if not exists campaigns_song_id_idx on public.campaigns (song_id);
create index if not exists campaigns_active_idx on public.campaigns (is_active)
  where is_active;
create index if not exists submissions_creator_id_idx on public.submissions (creator_id);
create index if not exists submissions_campaign_id_idx on public.submissions (campaign_id);
create index if not exists submissions_page_id_idx on public.submissions (page_id);
create index if not exists submissions_status_idx on public.submissions (status);
create index if not exists payouts_creator_id_idx on public.payouts (creator_id);
create index if not exists payouts_status_idx on public.payouts (status);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  selected_role text;
begin
  selected_role := coalesce(new.raw_user_meta_data ->> 'role', 'creator');
  if selected_role not in ('creator', 'artist') then
    selected_role := 'creator';
  end if;

  insert into public.profiles (id, role, full_name, phone_number, bank_details)
  values (
    new.id,
    selected_role,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name'
    ),
    coalesce(new.raw_user_meta_data ->> 'whatsapp', new.phone),
    '{}'::jsonb
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.pages enable row level security;
alter table public.songs enable row level security;
alter table public.campaigns enable row level security;
alter table public.submissions enable row level security;
alter table public.payouts enable row level security;

do $$
declare pol record;
begin
  for pol in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename in ('profiles', 'pages', 'songs', 'campaigns', 'submissions', 'payouts')
  loop
    execute format('drop policy if exists %I on public.%I', pol.policyname, pol.tablename);
  end loop;
end $$;

-- profiles
create policy "profiles_select_own_or_admin"
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy "profiles_insert_own_or_admin"
  on public.profiles for insert to authenticated
  with check ((id = auth.uid() and role in ('creator', 'artist')) or public.is_admin());
create policy "profiles_update_own_or_admin"
  on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- pages
create policy "pages_select_own_or_admin"
  on public.pages for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy "pages_insert_own_or_admin"
  on public.pages for insert to authenticated
  with check (user_id = auth.uid() or public.is_admin());
create policy "pages_update_own_or_admin"
  on public.pages for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy "pages_delete_own_or_admin"
  on public.pages for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- songs
create policy "songs_select_authenticated"
  on public.songs for select to authenticated using (true);
create policy "songs_insert_artist_or_admin"
  on public.songs for insert to authenticated
  with check (artist_id = auth.uid() or public.is_admin());
create policy "songs_update_own_or_admin"
  on public.songs for update to authenticated
  using (artist_id = auth.uid() or public.is_admin())
  with check (artist_id = auth.uid() or public.is_admin());
create policy "songs_delete_own_or_admin"
  on public.songs for delete to authenticated
  using (artist_id = auth.uid() or public.is_admin());

-- campaigns
create policy "campaigns_select_active_owned_or_admin"
  on public.campaigns for select to authenticated
  using (
    is_active
    or exists (
      select 1 from public.songs
      where songs.id = campaigns.song_id and songs.artist_id = auth.uid()
    )
    or public.is_admin()
  );
create policy "campaigns_insert_artist_or_admin"
  on public.campaigns for insert to authenticated
  with check (
    exists (
      select 1 from public.songs
      where songs.id = campaigns.song_id and songs.artist_id = auth.uid()
    )
    or public.is_admin()
  );
create policy "campaigns_update_owner_or_admin"
  on public.campaigns for update to authenticated
  using (
    exists (
      select 1 from public.songs
      where songs.id = campaigns.song_id and songs.artist_id = auth.uid()
    )
    or public.is_admin()
  )
  with check (
    exists (
      select 1 from public.songs
      where songs.id = campaigns.song_id and songs.artist_id = auth.uid()
    )
    or public.is_admin()
  );
create policy "campaigns_delete_owner_or_admin"
  on public.campaigns for delete to authenticated
  using (
    exists (
      select 1 from public.songs
      where songs.id = campaigns.song_id and songs.artist_id = auth.uid()
    )
    or public.is_admin()
  );

-- submissions
create policy "submissions_select_creator_artist_or_admin"
  on public.submissions for select to authenticated
  using (
    creator_id = auth.uid()
    or exists (
      select 1 from public.campaigns
      join public.songs on songs.id = campaigns.song_id
      where campaigns.id = submissions.campaign_id
        and songs.artist_id = auth.uid()
    )
    or public.is_admin()
  );
create policy "submissions_insert_creator_or_admin"
  on public.submissions for insert to authenticated
  with check (
    (
      creator_id = auth.uid()
      and status = 'pending'
      and verified_views = 0
      and exists (
        select 1 from public.pages
        where pages.id = submissions.page_id
          and pages.user_id = auth.uid()
          and pages.is_verified = true
      )
      and exists (
        select 1 from public.campaigns
        where campaigns.id = submissions.campaign_id
          and campaigns.is_active
          and campaigns.remaining_budget > 0
      )
    )
    or public.is_admin()
  );
create policy "submissions_update_artist_or_admin"
  on public.submissions for update to authenticated
  using (
    exists (
      select 1 from public.campaigns
      join public.songs on songs.id = campaigns.song_id
      where campaigns.id = submissions.campaign_id
        and songs.artist_id = auth.uid()
    )
    or public.is_admin()
  )
  with check (
    exists (
      select 1 from public.campaigns
      join public.songs on songs.id = campaigns.song_id
      where campaigns.id = submissions.campaign_id
        and songs.artist_id = auth.uid()
    )
    or public.is_admin()
  );
create policy "submissions_delete_creator_or_admin"
  on public.submissions for delete to authenticated
  using (
    (creator_id = auth.uid() and status = 'pending')
    or public.is_admin()
  );

-- payouts
create policy "payouts_select_own_or_admin"
  on public.payouts for select to authenticated
  using (creator_id = auth.uid() or public.is_admin());
create policy "payouts_admin_write"
  on public.payouts for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.pages to authenticated;
grant select, insert, update, delete on public.songs to authenticated;
grant select, insert, update, delete on public.campaigns to authenticated;
grant select, insert, update, delete on public.submissions to authenticated;
grant select, insert, update, delete on public.payouts to authenticated;

revoke update on public.profiles from authenticated;
grant update (full_name, avatar_url, phone_number, bank_details)
  on public.profiles to authenticated;

-- Also run:
--   supabase/migrations/20260723_payment_slips_showcase.sql
--   supabase/migrations/20260723_submitted_clips.sql
-- ---------------------------------------------------------------------------
