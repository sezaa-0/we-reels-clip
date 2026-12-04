-- Creator clip applications (Start Reeling / Apply flow)
create table if not exists public.submitted_clips (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  creator_id uuid not null references public.profiles (id) on delete cascade,
  page_id uuid references public.pages (id) on delete set null,
  video_url text not null,
  status text not null default 'pending_approval'
    check (status in ('pending_approval', 'approved', 'rejected', 'hold')),
  verified_views bigint not null default 0 check (verified_views >= 0),
  created_at timestamptz not null default now(),
  unique (campaign_id, video_url)
);

create index if not exists submitted_clips_creator_id_idx
  on public.submitted_clips (creator_id);
create index if not exists submitted_clips_campaign_id_idx
  on public.submitted_clips (campaign_id);
create index if not exists submitted_clips_status_idx
  on public.submitted_clips (status);

alter table public.submitted_clips enable row level security;

do $$
declare pol record;
begin
  for pol in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public' and tablename = 'submitted_clips'
  loop
    execute format('drop policy if exists %I on public.%I', pol.policyname, pol.tablename);
  end loop;
end $$;

create policy "submitted_clips_select_own_artist_or_admin"
  on public.submitted_clips for select to authenticated
  using (
    creator_id = auth.uid()
    or exists (
      select 1 from public.campaigns
      join public.songs on songs.id = campaigns.song_id
      where campaigns.id = submitted_clips.campaign_id
        and songs.artist_id = auth.uid()
    )
    or public.is_admin()
  );

create policy "submitted_clips_insert_own"
  on public.submitted_clips for insert to authenticated
  with check (
    creator_id = auth.uid()
    and status = 'pending_approval'
    and (
      page_id is null
      or exists (
        select 1 from public.pages
        where pages.id = submitted_clips.page_id
          and pages.user_id = auth.uid()
          and pages.is_verified = true
      )
    )
  );

create policy "submitted_clips_update_artist_or_admin"
  on public.submitted_clips for update to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.campaigns
      join public.songs on songs.id = campaigns.song_id
      where campaigns.id = submitted_clips.campaign_id
        and songs.artist_id = auth.uid()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.campaigns
      join public.songs on songs.id = campaigns.song_id
      where campaigns.id = submitted_clips.campaign_id
        and songs.artist_id = auth.uid()
    )
  );

grant select, insert, update, delete on public.submitted_clips to authenticated;
