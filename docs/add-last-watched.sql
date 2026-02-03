-- Add last_watched_at column to progress table
alter table public.progress 
add column if not exists last_watched_at integer default 0;

-- Add updated_at column for tracking
alter table public.progress
add column if not exists updated_at timestamp with time zone default timezone('utc'::text, now());