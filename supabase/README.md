# Supabase setup

The site reads projects from Supabase (read-only, published projects only).

## 1. Use your Supabase project
Create one only if you don't have one yet (https://supabase.com/dashboard).

## 2. Run the migrations (in order)
SQL editor → paste and run:
1. `migrations/20260101000000_create_projects.sql` — `projects`, `project_media`, indexes, RLS
2. `migrations/20260101000100_storage_bucket.sql` — public `portfolio-projects` bucket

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
3. Table editor → `project_media` → one row per gallery item (`project_id`, `media_path`, `media_type`, `alt_text`, `caption`, `sort_order`).

Changes appear on the site within about a minute.

## Notes
- Public buckets serve files to anyone who has the URL, so images of an *unpublished* project are
  not listed anywhere but are reachable if the exact path is known. Avoid uploading secrets.
- `cover_image_width/height` and `project_media.width/height` are optional; fill them to keep exact aspect ratios.
