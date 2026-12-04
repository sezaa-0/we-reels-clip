-- Campaign content rules + clip rejection reasons
alter table public.campaigns
  add column if not exists mandatory_hashtags text[] not null default array['#we_reels']::text[];

alter table public.campaigns
  add column if not exists artist_mention_handle text;

alter table public.campaigns
  add column if not exists content_guidelines text;

alter table public.submitted_clips
  add column if not exists rejection_reason text;
