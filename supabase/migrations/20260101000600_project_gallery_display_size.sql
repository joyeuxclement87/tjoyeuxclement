-- Optional editorial emphasis for the public Work gallery.
alter table public.projects
  add column if not exists display_size text not null default 'auto'
  check (display_size in ('auto', 'featured'));
