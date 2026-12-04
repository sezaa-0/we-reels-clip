-- Artist multi-platform social profiles + campaign target platforms
alter table public.profiles
  add column if not exists tiktok_handle text;

alter table public.profiles
  add column if not exists instagram_handle text;

alter table public.profiles
  add column if not exists facebook_url text;

alter table public.campaigns
  add column if not exists target_platforms text[] not null default array['tiktok', 'instagram']::text[];

alter table public.campaigns
  add column if not exists platform_handles jsonb not null default '{}'::jsonb;

do $$
begin
  alter table public.campaigns drop constraint if exists campaigns_platform_handles_check;
  alter table public.campaigns
    add constraint campaigns_platform_handles_check
    check (jsonb_typeof(platform_handles) = 'object');
exception when others then null;
end $$;
