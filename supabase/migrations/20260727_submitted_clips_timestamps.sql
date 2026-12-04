-- Ensure submitted_clips has both timestamp columns for compatibility.
alter table public.submitted_clips
  add column if not exists created_at timestamptz default now();

alter table public.submitted_clips
  add column if not exists submitted_at timestamptz default now();

-- Backfill whichever column is missing on older rows.
update public.submitted_clips
set created_at = submitted_at
where created_at is null
  and submitted_at is not null;

update public.submitted_clips
set submitted_at = created_at
where submitted_at is null
  and created_at is not null;

update public.submitted_clips
set created_at = now()
where created_at is null;

update public.submitted_clips
set submitted_at = created_at
where submitted_at is null;
