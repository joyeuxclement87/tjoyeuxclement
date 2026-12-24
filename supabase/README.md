# Supabase setup

The site reads projects from Supabase (read-only, published projects only).

## 1. Use your Supabase project
Create one only if you don't have one yet (https://supabase.com/dashboard).

## 2. Run the migrations (in order)
SQL editor → paste and run:
1. `migrations/20260101000000_create_projects.sql` — `projects`, `project_media`, indexes, RLS
2. `migrations/20260101000100_storage_bucket.sql` — public `portfolio-projects` bucket
3. `migrations/20260101000200_admin_auth_rls.sql` — admin access and storage write policies
4. `migrations/20260101000300_external_reference.sql` — optional project external references
5. `migrations/20260101000400_site_signature.sql` — public signature setting editable by admins
6. `migrations/20260101000500_project_media_google_drive.sql` — external video provider IDs and optional thumbnails
7. `migrations/20260101000600_project_gallery_display_size.sql` — optional Auto/Featured Work gallery sizing

(or with the CLI: `supabase link --project-ref <ref> && supabase db push`)

## 3. Environment variables
Copy `.env.example` to `.env.local` (and add the same values in your hosting dashboard):

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API → `anon` / publishable key |
| `NEXT_PUBLIC_SITE_URL` | Your live domain |

Never use the `service_role` key in the frontend.

## 4. Add a project (until the admin dashboard exists)
1. Storage → `portfolio-projects` → upload images (e.g. `my-project/cover.jpg`).
2. Table editor → `projects` → insert a row: `title`, `slug` (lowercase-with-dashes), `category`
   (one of: Graphic design, Branding, Social media design, Video editing, Motion graphics, Web design),
   `short_description`, `cover_image_path` (`my-project/cover.jpg`), `published = true`, `featured = true`.
3. Use Admin → Projects to add gallery images or Google Drive videos. Drive videos must be shared as
   **Anyone with the link – Viewer**; the site stores the Drive file ID and an optional thumbnail in
   Supabase Storage, not the video itself. Google Drive availability and playback limits are controlled
   by Google and the file owner.

Changes appear on the site within about a minute.

In Admin → Projects, **Work gallery size** defaults to **Auto**, which keeps each preview's stored aspect ratio.
Choose **Featured** to give a project a wider editorial placement without cropping its media.

The signature image can be uploaded or replaced in Admin → Site settings. Remove it there to show
the text signature instead.

For Google Drive videos, the admin editor makes a best-effort request for a public Drive thumbnail,
resizes it to at most 1280px, encodes it as WebP where supported (PNG otherwise), and saves it in the existing `portfolio-projects`
bucket. Google may not provide a thumbnail for every file. The embedded Drive player is cross-origin,
so the editor cannot capture a video frame directly; if needed, save a still image and choose it as that
video's single thumbnail. That same stored image is reused as the project cover when the video is selected.

## Notes
- Public buckets serve files to anyone who has the URL, so images of an *unpublished* project are
  not listed anywhere but are reachable if the exact path is known. Avoid uploading secrets.
- `cover_image_width/height` and `project_media.width/height` are optional; fill them to keep exact aspect ratios.
