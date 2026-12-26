import Link from "next/link";
import { getAdminUser } from "@/lib/supabase-server";
import ProjectsManager from "@/components/admin/ProjectsManager";
import type { ProjectRow } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const admin = await getAdminUser();
  if (!admin) return null;

  const { data, error } = await admin.supabase
    .from("projects")
    .select(
      "id,title,slug,category,short_description,description,client,project_year,role,tools,cover_image_path,cover_image_width,cover_image_height,video_url,display_size,featured,published,sort_order,created_at,project_media(id,media_path,media_type,alt_text,caption,sort_order,width,height,video_provider,video_id,thumbnail_path)"
    )
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
            Catalogue
          </p>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl tracking-[-0.02em] leading-none">
            All <em className="italic">projects.</em>
          </h1>
        </div>

        <Link
          href="/admin/projects/new"
          className="btn-interactive btn-primary self-start sm:self-auto inline-flex items-center gap-2 rounded-full bg-[var(--button-bg)] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--button-fg)]"
        >
          + New project
        </Link>
      </div>

      {error ? (
        <p role="alert" className="rounded-[18px] p-4 border border-red-500/40 text-sm text-red-600 dark:text-red-400">
          Failed to load projects: {error.message}
        </p>
      ) : (
        <ProjectsManager initialProjects={(data ?? []) as ProjectRow[]} />
      )}
    </div>
  );
}
