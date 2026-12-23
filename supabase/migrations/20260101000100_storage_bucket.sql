-- Public bucket for portfolio images and media.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-projects',
  'portfolio-projects',
  true,
  52428800, -- 50 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'video/mp4', 'video/webm']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Public buckets serve files by URL without any policy, so visitors can VIEW media.
-- No policies are created on storage.objects, which means the anon key cannot
-- upload, overwrite, list or delete. The future admin step will add
-- insert/update/delete policies for authenticated administrators on this bucket.
