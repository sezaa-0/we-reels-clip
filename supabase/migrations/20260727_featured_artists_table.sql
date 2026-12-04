-- Public showcase CMS tables for landing page + admin panel.
-- Fixes: "Could not find the table 'public.featured_artists' in the schema cache".

create table if not exists public.featured_artists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  photo_url text not null,
  song_name text not null,
  category text not null default 'Artist',
  is_verified boolean not null default true,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists featured_artists_published_idx
  on public.featured_artists (is_published, sort_order);

create table if not exists public.network_stats (
  id uuid primary key default gen_random_uuid(),
  stat_key text not null unique,
  label text not null,
  value text not null,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

insert into public.network_stats (stat_key, label, value, sort_order)
values
  ('creators_online', 'Creators online', '2,840', 1),
  ('verified_views', 'Verified views', '48.2M', 2),
  ('creator_earnings', 'Creator earnings (LKR)', '12.6M', 3),
  ('active_campaigns', 'Active campaigns', '126', 4)
on conflict (stat_key) do nothing;

alter table public.featured_artists enable row level security;
alter table public.network_stats enable row level security;

do $$
declare pol record;
begin
  for pol in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename in ('featured_artists', 'network_stats')
  loop
    execute format('drop policy if exists %I on public.%I', pol.policyname, pol.tablename);
  end loop;
end $$;

create policy "featured_artists_public_read"
  on public.featured_artists for select
  using (is_published = true or public.is_admin());

create policy "featured_artists_admin_write"
  on public.featured_artists for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "network_stats_public_read"
  on public.network_stats for select
  using (true);

create policy "network_stats_admin_write"
  on public.network_stats for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update, delete on public.featured_artists to authenticated;
grant select, insert, update, delete on public.network_stats to authenticated;
grant select on public.featured_artists to anon;
grant select on public.network_stats to anon;
