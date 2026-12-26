import type { Project, ProjectImage, ProjectVideo } from "@/types";
import { googleDrivePreviewUrl } from "@/lib/google-drive";
import { normalizeProjectDisplaySize, type ProjectDisplaySize } from "@/lib/project-display-size";

/**
 * Minimal read-only Supabase (PostgREST) client.
 * Uses only the PUBLIC url + anon key. Row Level Security guarantees visitors
 * can read published projects and nothing else. Never use the service-role key here.
 */
export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export const BUCKET = "portfolio-projects";

export const isSupabaseConfigured = Boolean(SUPABASE_URL && ANON_KEY);

export function storageUrl(path?: string | null): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/");
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${clean}`;
}

interface MediaRow {
  id: string;
  media_path: string;
  media_type: "image" | "video";
  alt_text: string | null;
  caption: string | null;
  sort_order: number | null;
  width: number | null;
  height: number | null;
  video_provider?: string | null;
  video_id?: string | null;
  thumbnail_path?: string | null;
}

export interface ProjectRow {
  id: string;
  title: string;
  slug: string;
  category: string;
  short_description: string | null;
  description: string | null;
  client: string | null;
  project_year: number | null;
  role: string | null;
  tools: string[] | null;
  cover_image_path: string | null;
  cover_image_width: number | null;
  cover_image_height: number | null;
  video_url: string | null;
  external_platform?: string | null;
  external_url?: string | null;
  external_label?: string | null;
  display_size?: ProjectDisplaySize | null;
  featured: boolean;
  published: boolean;
  sort_order: number | null;
  created_at: string;
  project_media?: MediaRow[] | null;
}

const PROJECT_SELECT = [
  "id,title,slug,category,short_description,description,client,project_year,role,tools",
  "cover_image_path,cover_image_width,cover_image_height,video_url,featured,published,sort_order,created_at",
].join(",");

const PROJECT_SELECT_WITH_DISPLAY_SIZE = `${PROJECT_SELECT},display_size`;
const SELECT = [
  PROJECT_SELECT_WITH_DISPLAY_SIZE.replace(
    "video_url,featured",
    "video_url,external_platform,external_url,external_label,featured"
  ),
].join(",");
const LEGACY_SELECT = PROJECT_SELECT_WITH_DISPLAY_SIZE;

const MEDIA_FIELDS =
  "project_media(id,media_path,media_type,alt_text,caption,sort_order,width,height,video_provider,video_id,thumbnail_path)";
const LEGACY_MEDIA_FIELDS = "project_media(id,media_path,media_type,alt_text,caption,sort_order,width,height)";
const DETAIL_SELECT = `${SELECT},${MEDIA_FIELDS}`;
const LEGACY_DETAIL_SELECT = `${LEGACY_SELECT},${LEGACY_MEDIA_FIELDS}`;
const BASE_DETAIL_SELECT = `${PROJECT_SELECT_WITH_DISPLAY_SIZE},${LEGACY_MEDIA_FIELDS}`;
const LEGACY_BASE_DETAIL_SELECT = `${PROJECT_SELECT},${LEGACY_MEDIA_FIELDS}`;

/** Maps a database row to the site-wide `Project` shape. */
export function mapProjectRow(row: ProjectRow): Project {
  const media = [...(row.project_media ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const images: ProjectImage[] = media
    .filter((m) => m.media_type === "image")
    .map((m) => ({
      url: storageUrl(m.media_path),
      alt: m.alt_text || undefined,
      caption: m.caption || undefined,
      width: m.width ?? undefined,
      height: m.height ?? undefined,
      sortOrder: m.sort_order ?? undefined,
    }));
  const videos: ProjectVideo[] = media
    .filter((m) => m.media_type === "video")
    .flatMap((m) => {
      const url =
        m.video_provider === "google_drive"
          ? googleDrivePreviewUrl(m.video_id || "")
          : storageUrl(m.media_path);
      if (!url) return [];
      return [{
        url,
        title: m.alt_text || undefined,
        caption: m.caption || undefined,
        thumbnail: m.thumbnail_path
          ? storageUrl(m.thumbnail_path)
          : m.video_provider === "google_drive"
            ? undefined
            : storageUrl(row.cover_image_path),
        width: m.width ?? undefined,
        height: m.height ?? undefined,
        sortOrder: m.sort_order ?? undefined,
      }];
    });
  const coverMedia = media.find((m) =>
    m.media_type === "video"
      ? m.thumbnail_path === row.cover_image_path
      : m.media_path === row.cover_image_path
  );

  return {
    slug: row.slug,
    title: row.title,
    category: row.category,
    line: row.short_description || "",
    description: row.description || undefined,
    client: row.client || undefined,
    year: row.project_year ? String(row.project_year) : undefined,
    role: row.role || undefined,
    tools: row.tools && row.tools.length ? row.tools : undefined,
    image: storageUrl(row.cover_image_path),
    imageWidth: row.cover_image_width ?? coverMedia?.width ?? undefined,
    imageHeight: row.cover_image_height ?? coverMedia?.height ?? undefined,
    images: images.length ? images : undefined,
    videoUrl: row.video_url || undefined,
    externalPlatform: row.external_platform || undefined,
    externalUrl: row.external_url || undefined,
    externalLabel: row.external_label || undefined,
    displaySize: normalizeProjectDisplaySize(row.display_size),
    videos: videos.length ? videos : undefined,
    featured: row.featured,
    published: row.published,
    publishedAt: row.created_at,
    sortOrder: row.sort_order ?? 0,
  };
}

async function fetchProjectRows(select: string, filter: string): Promise<Response> {
  const headers = { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}`, Accept: "application/json" };
  const url = `${SUPABASE_URL}/rest/v1/projects?select=${encodeURIComponent(select)}&${filter}`;
  return fetch(url, {
    headers,
    next: { revalidate: 60, tags: ["projects"] },
    signal: AbortSignal.timeout(8000),
  });
}

async function parseProjectRows(res: Response): Promise<ProjectRow[]> {
  if (!res.ok) throw new Error(`Supabase responded ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Unexpected Supabase response");
  return data as ProjectRow[];
}

/** Fetches only project summaries; gallery media is loaded on project detail pages. */
export async function fetchPublishedProjectRows(): Promise<ProjectRow[]> {
  let res = await fetchProjectRows(SELECT, "published=eq.true&order=sort_order.asc,created_at.desc");
  if (res.status === 400) {
    res = await fetchProjectRows(LEGACY_SELECT, "published=eq.true&order=sort_order.asc,created_at.desc");
  }
  if (res.status === 400) {
    res = await fetchProjectRows(PROJECT_SELECT, "published=eq.true&order=sort_order.asc,created_at.desc");
  }
  return parseProjectRows(res);
}

/** Reads public work-history entries stored in the singleton site settings row. */
export async function fetchSiteExperienceEntries(): Promise<unknown> {
  const headers = {
    apikey: ANON_KEY,
    Authorization: `Bearer ${ANON_KEY}`,
    Accept: "application/json",
  };
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/site_settings?select=experience_entries&id=eq.1`,
    {
      headers,
      next: { revalidate: 60, tags: ["site-settings"] },
      signal: AbortSignal.timeout(8000),
    }
  );
  if (!response.ok) throw new Error(`Supabase responded ${response.status}`);

  const rows: unknown = await response.json();
  if (!Array.isArray(rows)) throw new Error("Unexpected site settings response");
  if (rows.length === 0) return [];

  const row: unknown = rows[0];
  if (typeof row !== "object" || row === null || !("experience_entries" in row)) {
    throw new Error("Site settings response is missing experience entries");
  }
  return row.experience_entries;
}

/** Fetches one published project together with its ordered media gallery. */
export async function fetchPublishedProjectBySlug(slug: string): Promise<ProjectRow | undefined> {
  const filter = `slug=eq.${encodeURIComponent(slug)}&published=eq.true&limit=1`;
  let res = await fetchProjectRows(DETAIL_SELECT, filter);
  if (res.status === 400) res = await fetchProjectRows(LEGACY_DETAIL_SELECT, filter);
  if (res.status === 400) res = await fetchProjectRows(BASE_DETAIL_SELECT, filter);
  if (res.status === 400) res = await fetchProjectRows(LEGACY_BASE_DETAIL_SELECT, filter);
  const rows = await parseProjectRows(res);
  return rows[0];
}
