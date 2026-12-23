-- Admin authorization + write RLS policies for projects, project_media, and storage.
-- Run this in Supabase Dashboard -> SQL Editor after the Step 9 migrations.

-- ─── 1. Admin whitelist ─────────────────────────────────────────────────────
create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;

drop policy if exists "Authenticated user can read own admin row" on public.admin_users;
create policy "Authenticated user can read own admin row"
  on public.admin_users for select
  to authenticated
  using (auth.uid() = user_id);

-- Helper used by RLS policies and server checks.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ─── 2. Admin read/write policies on projects & project_media ───────────────
grant select, insert, update, delete on public.projects, public.project_media to authenticated;

drop policy if exists "Admins can read all projects" on public.projects;
create policy "Admins can read all projects"
  on public.projects for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert projects" on public.projects;
create policy "Admins can insert projects"
  on public.projects for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update projects" on public.projects;
create policy "Admins can update projects"
  on public.projects for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete projects" on public.projects;
create policy "Admins can delete projects"
  on public.projects for delete
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can read all project media" on public.project_media;
create policy "Admins can read all project media"
  on public.project_media for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert project media" on public.project_media;
create policy "Admins can insert project media"
  on public.project_media for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update project media" on public.project_media;
create policy "Admins can update project media"
  on public.project_media for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete project media" on public.project_media;
create policy "Admins can delete project media"
  on public.project_media for delete
  to authenticated
  using (public.is_admin());

-- ─── 3. Admin storage policies for `portfolio-projects` bucket ──────────────
drop policy if exists "Admins can upload portfolio media" on storage.objects;
create policy "Admins can upload portfolio media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-projects' and public.is_admin());

drop policy if exists "Admins can update portfolio media" on storage.objects;
create policy "Admins can update portfolio media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-projects' and public.is_admin())
  with check (bucket_id = 'portfolio-projects' and public.is_admin());

drop policy if exists "Admins can delete portfolio media" on storage.objects;
create policy "Admins can delete portfolio media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-projects' and public.is_admin());
