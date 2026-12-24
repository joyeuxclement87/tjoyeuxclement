import type { Project } from "@/types";
import { googleDrivePreviewUrl } from "@/lib/google-drive";

export const CATEGORIES = [
  "Graphic design",
  "Branding",
  "Social media design",
  "Video editing",
  "Motion graphics",
  "Web design",
] as const;

/** Maps any stored category value to one of the portfolio categories. */
export function normalizeCategory(project: Pick<Project, "category" | "displayCategory">): string {
  const raw = (project.category || project.displayCategory || "").trim().toLowerCase();
  if (raw.includes("video")) return "Video editing";
  if (raw.includes("motion")) return "Motion graphics";
  if (raw.includes("social")) return "Social media design";
  if (raw.includes("web") || raw.includes("ui") || raw.includes("digital")) return "Web design";
  if (raw.includes("brand") || raw.includes("logo")) return "Branding";
  return "Graphic design";
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Visual layout used by the project page, chosen from the project's category. */
export type ProjectLayout = "graphic" | "branding" | "social" | "video" | "web";

export function getProjectLayout(project: Pick<Project, "category" | "displayCategory" | "type">): ProjectLayout {
  switch (normalizeCategory(project)) {
    case "Branding": return "branding";
    case "Social media design": return "social";
    case "Video editing":
    case "Motion graphics": return "video";
    case "Web design": return "web";
    default: return "graphic";
  }
}

export type VideoEmbed =
  | { kind: "file"; src: string }
  | { kind: "iframe"; src: string };

/** Turns supported provider links into embed URLs; anything else is a hosted file. */
export function getVideoEmbed(url: string): VideoEmbed {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "drive.google.com") {
      const driveMatch = u.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]{10,200})\/preview\/?$/);
      const src = driveMatch ? googleDrivePreviewUrl(driveMatch[1]) : null;
      if (src) return { kind: "iframe", src };
    }
    if (host === "youtu.be") return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}` };
    if (host === "youtube.com" || host === "m.youtube.com") {
      const id = u.searchParams.get("v") || (u.pathname.startsWith("/embed/") ? u.pathname.split("/")[2] : "");
      if (id) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}` };
    }
    if (host === "vimeo.com") {
      const id = u.pathname.split("/").filter(Boolean)[0];
      if (id && /^\d+$/.test(id)) return { kind: "iframe", src: `https://player.vimeo.com/video/${id}` };
    }
  } catch {
    /* fall through to file */
  }
  return { kind: "file", src: url };
}

const time = (p: Project) => (p.publishedAt ? Date.parse(p.publishedAt) || 0 : 0);

/** Published, already-live projects: manual sort_order first, then newest. */
export function filterPublished(projects: Project[], now = Date.now()): Project[] {
  return projects
    .filter((p) => p.published !== false && (!p.publishedAt || time(p) <= now))
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || time(b) - time(a));
}

/**
 * Homepage selection: featured first (newest first), then topped up with the
 * most recent remaining projects until `limit` is reached.
 */
export function selectFeatured(published: Project[], limit = 4): Project[] {
  const featured = published.filter((p) => p.featured);
  const rest = published.filter((p) => !p.featured);
  return [...featured, ...rest].slice(0, limit);
}
