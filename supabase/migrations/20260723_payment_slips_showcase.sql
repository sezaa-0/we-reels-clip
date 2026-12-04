-- Additive migration: payment slips + public showcase CMS
-- Run in Supabase SQL editor after the base schema.

alter table public.campaigns
  add column if not exists payment_status text not null default 'unpaid';

alter table public.campaigns
  add column if not exists bank_slip_url text;

alter table public.campaigns
  add column if not exists payment_reference text;

alter table public.campaigns
  add column if not exists payment_submitted_at timestamptz;

do $$
begin
  alter table public.campaigns drop constraint if exists campaigns_payment_status_check;
  alter table public.campaigns
    add constraint campaigns_payment_status_check
    check (payment_status in ('unpaid', 'pending_review', 'approved', 'rejected'));
exception when others then null;
end $$;

create table if not exists public.payment_slips (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  artist_id uuid not null references public.profiles (id) on delete cascade,
  slip_url text not null,
  reference_number text not null,
  amount numeric(14, 2) not null check (amount > 0),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index if not exists payment_slips_status_idx on public.payment_slips (status);
create index if not exists payment_slips_campaign_id_idx on public.payment_slips (campaign_id);
create index if not exists payment_slips_artist_id_idx on public.payment_slips (artist_id);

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

-- Seed featured Sri Lankan artists (idempotent by name)
insert into public.featured_artists (name, photo_url, song_name, category, is_verified, sort_order)
select * from (values
  (
    'Yohani',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=640&q=85',
    'Manike Mage Hithe',
    'Pop / Viral',
    true,
    1
  ),
  (
    'Bathiya & Santhush',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=640&q=85',
    'Visekariye',
    'Duo',
    true,
    2
  ),
  (
    'Iraj',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=640&q=85',
    'Mathaka Aththe',
    'Hip-Hop',
    true,
    3
  ),
  (
    'Dinesh Gamage',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=640&q=85',
    'Sansarini',
    'Indie Pop',
    true,
    4
  ),
  (
    'Umaria Sinhawansa',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=640&q=85',
    'Desa Giya',
    'Vocalist',
    true,
    5
  ),
  (
    'Chamara Weerasinghe',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=640&q=85',
    'Oba Nisa',
    'Classical Fusion',
    true,
    6
  ),
  (
    'Kasun Kalhara',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=640&q=85',
    'Oba Mata Den',
    'Ballad',
    true,
    7
  ),
  (
    'Nadeemal Perera',
    'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=640&q=85',
    'Sanda Hiru Tharu',
    'Indie',
    true,
    8
  )
) as seed(name, photo_url, song_name, category, is_verified, sort_order)
where not exists (
  select 1 from public.featured_artists fa where fa.name = seed.name
);

insert into public.network_stats (stat_key, label, value, sort_order)
values
  ('creators_online', 'Creators online', '2,840', 1),
  ('verified_views', 'Verified views', '48.2M', 2),
  ('creator_earnings', 'Creator earnings (LKR)', '12.6M', 3),
  ('active_campaigns', 'Active campaigns', '126', 4)
on conflict (stat_key) do nothing;

alter table public.payment_slips enable row level security;
alter table public.featured_artists enable row level security;
alter table public.network_stats enable row level security;

do $$
declare pol record;
begin
  for pol in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename in ('payment_slips', 'featured_artists', 'network_stats')
  loop
    execute format('drop policy if exists %I on public.%I', pol.policyname, pol.tablename);
  end loop;
end $$;

create policy "payment_slips_select_own_or_admin"
  on public.payment_slips for select to authenticated
  using (artist_id = auth.uid() or public.is_admin());

create policy "payment_slips_insert_own"
  on public.payment_slips for insert to authenticated
  with check (artist_id = auth.uid() or public.is_admin());

create policy "payment_slips_update_admin"
  on public.payment_slips for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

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

grant select, insert, update, delete on public.payment_slips to authenticated;
grant select, insert, update, delete on public.featured_artists to authenticated;
grant select, insert, update, delete on public.network_stats to authenticated;
grant select on public.featured_artists to anon;
grant select on public.network_stats to anon;
