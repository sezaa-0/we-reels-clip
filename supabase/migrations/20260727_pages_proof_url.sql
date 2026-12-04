-- Ensure page verification screenshot column exists on pages.
-- Fixes: "column pages.proof_url does not exist"
alter table public.pages
  add column if not exists proof_url text;
