-- Optional external publication reference (e.g. original Instagram post or Reel).
alter table public.projects
  add column if not exists external_platform text,
  add column if not exists external_url      text,
  add column if not exists external_label    text;

alter table public.projects
  drop constraint if exists projects_external_url_http_check;

alter table public.projects
  add constraint projects_external_url_http_check
  check (external_url is null or external_url ~* '^https?://');
