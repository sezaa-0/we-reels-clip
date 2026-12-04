-- Payment slip verification: campaign columns + optional payment_slips table.
-- Safe to re-run. Fixes "Could not find the table 'public.payment_slips'".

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

alter table public.payment_slips enable row level security;

do $$
declare pol record;
begin
  for pol in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public' and tablename = 'payment_slips'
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

grant select, insert, update, delete on public.payment_slips to authenticated;
