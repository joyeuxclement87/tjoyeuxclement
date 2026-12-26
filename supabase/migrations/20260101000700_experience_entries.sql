-- Editable public work-history entries stored with the singleton site settings.
alter table public.site_settings
  add column if not exists experience_entries jsonb not null default '[]'::jsonb;

alter table public.site_settings
  drop constraint if exists site_settings_experience_entries_array;
alter table public.site_settings
  add constraint site_settings_experience_entries_array
  check (jsonb_typeof(experience_entries) = 'array');
