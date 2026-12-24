import { cache } from "react";
import type { Project } from "@/types";
import {
  fetchPublishedProjectBySlug,
  fetchPublishedProjectRows,
  isSupabaseConfigured,
  mapProjectRow,
} from "@/lib/supabase";
import { filterPublished, selectFeatured, slugify } from "@/lib/project-utils";

/**
 * ─── Single project data layer ───────────────────────────────────────────
 * Home, /work, /work/[slug] and the sitemap all read through this file;
 * the data itself lives in Supabase (see /supabase).
 */
export type ProjectsStatus = "ok" | "unconfigured" | "error";

export interface ProjectsResult {
  projects: Project[];
  status: ProjectsStatus;
}

function ensureUniqueSlugs(projects: Project[]): Project[] {
  const seen = new Set<string>();
  return projects.map((p) => {
    const base = p.slug || slugify(p.title) || "project";
    let slug = base;
    let i = 2;
    while (seen.has(slug)) slug = `${base}-${i++}`;
    seen.add(slug);
    return { ...p, slug };
  });
}

/** Never throws: a database outage degrades to an error state instead of breaking the site. */
export const getProjectsResult = cache(async (): Promise<ProjectsResult> => {
  if (!isSupabaseConfigured) return { projects: [], status: "unconfigured" };
  try {
    const rows = await fetchPublishedProjectRows();
    const projects = ensureUniqueSlugs(filterPublished(rows.map(mapProjectRow)));
    return { projects, status: "ok" };
  } catch (err) {
    console.error("Failed to load projects from Supabase:", err);
    return { projects: [], status: "error" };
  }
});

/** All published projects (ordered by sort_order, then newest). */
export async function getPublishedProjects(): Promise<Project[]> {
  return (await getProjectsResult()).projects;
}

/** Homepage selection: featured first, topped up with the newest published projects. */
export async function getFeaturedProjects(limit = 4): Promise<Project[]> {
  return selectFeatured(await getPublishedProjects(), limit);
}

export const getProjectBySlug = cache(async (slug: string): Promise<Project | undefined> => {
  if (!isSupabaseConfigured) return undefined;
  const row = await fetchPublishedProjectBySlug(slug);
  return row ? mapProjectRow(row) : undefined;
});

export async function getAdjacentProjects(slug: string) {
  const all = await getPublishedProjects();
  const i = all.findIndex((p) => p.slug === slug);
  if (i === -1) return { prev: undefined, next: undefined };
  return { prev: all[i - 1], next: all[i + 1] };
}
