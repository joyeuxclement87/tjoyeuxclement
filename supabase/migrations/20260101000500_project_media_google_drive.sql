-- Optional provider metadata for externally hosted project videos.
-- media_path remains required by the existing schema; Google Drive rows store
-- "google-drive:<file-id>" there rather than a sharing URL or video binary.
alter table public.project_media
  add column if not exists video_provider text,
  add column if not exists video_id text,
  add column if not exists thumbnail_path text;

comment on column public.project_media.video_provider is
  'External video provider, currently google_drive; nullable for existing media.';
comment on column public.project_media.video_id is
  'Provider-specific video identifier; Google Drive rows store the file ID.';
comment on column public.project_media.thumbnail_path is
  'Optional project-media thumbnail path in the existing Supabase Storage bucket.';
