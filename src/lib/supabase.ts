import type { Project, ProjectImage, ProjectVideo } from "@/types";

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
  featured: boolean;
  published: boolean;
  sort_order: number | null;
  created_at: string;
  project_media?: MediaRow[] | null;
}

const BASE_SELECT = [
  "id,title,slug,category,short_description,description,client,project_year,role,tools",
  "cover_image_path,cover_image_width,cover_image_height,video_url,featured,published,sort_order,created_at",
  "project_media(id,media_path,media_type,alt_text,caption,sort_order,width,height)",
].join(",");

const SELECT = [
  "id,title,slug,category,short_description,description,client,project_year,role,tools",
  "cover_image_path,cover_image_width,cover_image_height,video_url,external_platform,external_url,external_label,featured,published,sort_order,created_at",
  "project_media(id,media_path,media_type,alt_text,caption,sort_order,width,height)",
].join(",");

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
    }));
  const videos: ProjectVideo[] = media
    .filter((m) => m.media_type === "video")
    .map((m) => ({ url: storageUrl(m.media_path), title: m.alt_text || undefined, caption: m.caption || undefined }));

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
    imageWidth: row.cover_image_width ?? undefined,
    imageHeight: row.cover_image_height ?? undefined,
    images: images.length ? images : undefined,
    videoUrl: row.video_url || undefined,
    externalPlatform: row.external_platform || undefined,
    externalUrl: row.external_url || undefined,
    externalLabel: row.external_label || undefined,
    videos: videos.length ? videos : undefined,
    featured: row.featured,
    published: row.published,
    publishedAt: row.created_at,
    sortOrder: row.sort_order ?? 0,
  };
}

/** Fetches all published projects with their media. Throws on any failure. */
export async function fetchPublishedProjectRows(): Promise<ProjectRow[]> {
  const headers = { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}`, Accept: "application/json" };
  const url = `${SUPABASE_URL}/rest/v1/projects?select=${encodeURIComponent(SELECT)}&published=eq.true&order=sort_order.asc,created_at.desc`;
  let res = await fetch(url, {
    headers,
    next: { revalidate: 60, tags: ["projects"] },
    signal: AbortSignal.timeout(8000),
  });
  // Fallback if the optional external_reference migration has not been applied yet.
  if (res.status === 400) {
    const fallbackUrl = `${SUPABASE_URL}/rest/v1/projects?select=${encodeURIComponent(BASE_SELECT)}&published=eq.true&order=sort_order.asc,created_at.desc`;
    res = await fetch(fallbackUrl, {
      headers,
      next: { revalidate: 60, tags: ["projects"] },
      signal: AbortSignal.timeout(8000),
    });
  }
  if (!res.ok) throw new Error(`Supabase responded ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Unexpected Supabase response");
  return data as ProjectRow[];
}
