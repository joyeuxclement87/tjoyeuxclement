-- Portfolio projects + gallery media.
-- Run in the Supabase SQL editor (or `supabase db push`). Safe to read top to bottom.

-- ─── projects ──────────────────────────────────────────────────────────────
create table if not exists public.projects (
  id                  uuid primary key default gen_random_uuid(),
  title               text not null check (char_length(btrim(title)) > 0),
  slug                text not null unique
                      check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category            text not null
                      check (category in (
                        'Graphic design', 'Branding', 'Social media design',
                        'Video editing', 'Motion graphics', 'Web design'
                      )),
  short_description   text not null default '',
  description         text,
  client              text,
  project_year        smallint check (project_year between 1990 and 2100),
  role                text,
  tools               text[] not null default '{}',
  cover_image_path    text not null,            -- path inside the `portfolio-projects` bucket
  cover_image_width   integer check (cover_image_width  > 0),  -- optional, keeps aspect ratio
  cover_image_height  integer check (cover_image_height > 0),  -- optional, keeps aspect ratio
  video_url           text,                     -- mp4 URL, YouTube or Vimeo link
  featured            boolean not null default false,
  published           boolean not null default false,
  sort_order          integer not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists projects_published_order_idx
  on public.projects (sort_order, created_at desc) where published;
create index if not exists projects_featured_idx
  on public.projects (sort_order, created_at desc) where published and featured;
create index if not exists projects_category_idx
  on public.projects (category) where published;

-- keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ─── project_media (gallery) ───────────────────────────────────────────────
create table if not exists public.project_media (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.projects (id) on delete cascade,
  media_path  text not null,                    -- storage path (or a full https URL for external video)
  media_type  text not null default 'image' check (media_type in ('image', 'video')),
  alt_text    text not null default '',
  caption     text,
  sort_order  integer not null default 0,
  width       integer check (width  > 0),       -- optional, keeps aspect ratio
  height      integer check (height > 0),       -- optional, keeps aspect ratio
  created_at  timestamptz not null default now(),
  unique (project_id, media_path)
);

create index if not exists project_media_project_idx
  on public.project_media (project_id, sort_order);

-- ─── Row Level Security ────────────────────────────────────────────────────
alter table public.projects      enable row level security;
alter table public.project_media enable row level security;

-- Visitors (anon key) may only READ published projects and their media.
drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects for select
  to anon, authenticated
  using (published);

drop policy if exists "Public can read media of published projects" on public.project_media;
create policy "Public can read media of published projects"
  on public.project_media for select
  to anon, authenticated
  using (exists (
    select 1 from public.projects p
    where p.id = project_media.project_id and p.published
  ));

-- No insert/update/delete policies exist, and write privileges are removed, so
-- the public anon key cannot modify data. The future admin-dashboard step will
-- add write policies for authenticated administrators only.
revoke all on public.projects, public.project_media from anon, authenticated;
grant select on public.projects, public.project_media to anon, authenticated;
