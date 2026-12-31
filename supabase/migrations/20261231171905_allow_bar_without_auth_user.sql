-- The single-bar app can be initialized without a Supabase Auth account.
alter table public.bars alter column created_by drop not null;
