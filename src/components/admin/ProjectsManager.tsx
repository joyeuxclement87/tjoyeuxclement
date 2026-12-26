'use client';

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  TbSearch,
  TbEdit,
  TbTrash,
  TbArrowUpRight,
  TbStar,
  TbStarFilled,
} from "react-icons/tb";
import { CATEGORIES } from "@/lib/project-utils";
import { BUCKET, storageUrl, type ProjectRow } from "@/lib/supabase";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { MOTION_EASE } from "@/components/ui/Reveal";

type StatusFilter = "All" | "Published" | "Draft" | "Featured";

async function revalidatePortfolio(slug?: string) {
  await fetch("/api/admin/revalidate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slug }),
  }).catch(() => {});
}

export default function ProjectsManager({
  initialProjects,
}: {
  initialProjects: ProjectRow[];
}) {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectRow[]>(initialProjects);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ProjectRow | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (q && !p.title.toLowerCase().includes(q) && !p.slug.toLowerCase().includes(q)) {
        return false;
      }
      if (categoryFilter !== "All" && p.category !== categoryFilter) {
        return false;
      }
      if (statusFilter === "Published" && !p.published) return false;
      if (statusFilter === "Draft" && p.published) return false;
      if (statusFilter === "Featured" && !p.featured) return false;
      return true;
    });
  }, [projects, search, categoryFilter, statusFilter]);

  async function toggleField(project: ProjectRow, field: "published" | "featured") {
    if (busyId) return;
    setBusyId(project.id);
    setFeedback(null);
    const nextVal = !project[field];

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase
        .from("projects")
        .update({ [field]: nextVal })
        .eq("id", project.id);

      if (error) throw error;

      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, [field]: nextVal } : p))
      );
      await revalidatePortfolio(project.slug);
      setFeedback({
        type: "ok",
        text:
          field === "published"
            ? `"${project.title}" is now ${nextVal ? "published" : "a draft"}.`
            : `"${project.title}" ${nextVal ? "featured on homepage" : "removed from featured"}.`,
      });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to update project.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(project: ProjectRow) {
    if (busyId) return;
    setBusyId(project.id);
    setFeedback(null);

    try {
      const supabase = createSupabaseBrowserClient();

      // Collect storage paths belonging to this project (ignore external http URLs)
      const pathsToRemove = [...new Set([
        project.cover_image_path,
        ...(project.project_media ?? []).flatMap((m) => [m.media_path, m.thumbnail_path]),
      ])].filter(
        (p): p is string =>
          Boolean(p) && !/^https?:\/\//i.test(p!) && !p!.startsWith("google-drive:")
      );

      const { error } = await supabase.from("projects").delete().eq("id", project.id);
      if (error) throw error;

      if (pathsToRemove.length > 0) {
        await supabase.storage.from(BUCKET).remove(pathsToRemove).catch(() => {});
      }

      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      setConfirmDelete(null);
      await revalidatePortfolio(project.slug);
      setFeedback({ type: "ok", text: `Deleted "${project.title}".` });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to delete project.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pb-6 border-b border-[var(--border)]">
        <div className="md:col-span-5 relative">
          <TbSearch className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.75} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects by title…"
            aria-label="Search projects by title"
            className="input-field w-full rounded-[14px] pl-10 pr-4 py-2.5 bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] hover:border-[var(--foreground)]/35"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="input-field w-full rounded-[14px] px-3.5 py-2.5 bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--foreground)] hover:border-[var(--foreground)]/35"
          >
            <option value="All">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            aria-label="Filter by status"
            className="input-field w-full rounded-[14px] px-3.5 py-2.5 bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--foreground)] hover:border-[var(--foreground)]/35"
          >
            <option value="All">All statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Drafts</option>
            <option value="Featured">Featured</option>
          </select>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`rounded-[16px] px-4 py-3 border text-sm ${
            feedback.type === "ok"
              ? "border-[var(--success)]/40 bg-[var(--surface)] text-[var(--foreground)]"
              : "border-red-500/40 bg-red-500/5 text-red-600 dark:text-red-400"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* List */}
      {filtered.length === 0 ? (
        <div className="rounded-[18px] py-16 text-center border border-[var(--border)] bg-[var(--surface)]">
          <p className="text-[var(--muted)] text-sm">
            {projects.length === 0
              ? "No projects yet. Create your first project to get started."
              : "No projects match your current filters."}
          </p>
          {projects.length === 0 && (
            <Link
              href="/admin/projects/new"
              className="btn-interactive btn-primary mt-4 inline-flex items-center rounded-full bg-[var(--button-bg)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--button-fg)]"
            >
              + Add project
            </Link>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-[var(--border)] overflow-hidden rounded-[18px] border border-[var(--border)]">
          {filtered.map((project) => {
            const thumb = storageUrl(project.cover_image_path);
            const busy = busyId === project.id;
            return (
              <li
                key={project.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--background)] hover:bg-[var(--surface)]/60 transition-colors"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <Link
                    href={`/admin/projects/${project.id}`}
                    className="w-20 h-14 shrink-0 rounded-[12px] bg-[var(--surface)] border border-[var(--border)] overflow-hidden block"
                  >
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumb}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] font-mono text-[var(--muted)]">
                        No img
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/projects/${project.id}`}
                        className="font-editorial text-xl leading-tight tracking-[-0.01em] hover:italic truncate"
                      >
                        {project.title}
                      </Link>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.12em] border ${
                          project.published
                            ? "border-[var(--success)]/40 text-[var(--success)]"
                            : "border-[var(--border)] text-[var(--muted)]"
                        }`}
                      >
                        {project.published ? "Published" : "Draft"}
                      </span>
                      {project.featured && (
                        <span className="rounded-full px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.12em] border border-[var(--accent)]/40 text-[var(--accent)]">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted)] truncate">
                      {project.category}
                      {project.project_year ? ` · ${project.project_year}` : ""}
                      {` · Order ${project.sort_order ?? 0}`}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleField(project, "featured")}
                    title={project.featured ? "Remove from homepage featured" : "Feature on homepage"}
                    aria-label={project.featured ? `Unfeature ${project.title}` : `Feature ${project.title}`}
                    className="icon-circle inline-flex w-11 h-11 items-center justify-center rounded-full border border-[var(--border)] disabled:opacity-50"
                  >
                    {project.featured ? (
                      <TbStarFilled className="w-4 h-4 text-[var(--accent)]" />
                    ) : (
                      <TbStar className="w-4 h-4 text-[var(--muted)]" strokeWidth={1.75} />
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => toggleField(project, "published")}
                    className="btn-interactive btn-secondary rounded-full border border-[var(--border)] px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.1em] disabled:opacity-50"
                  >
                    {project.published ? "Unpublish" : "Publish"}
                  </button>

                  <Link
                    href={`/admin/projects/${project.id}`}
                    className="btn-interactive btn-secondary inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.1em]"
                  >
                    <TbEdit className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Edit</span>
                  </Link>

                  {project.published && (
                    <Link
                      href={`/work/${project.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="View live page"
                      aria-label={`View ${project.title} live`}
                      className="icon-circle inline-flex w-11 h-11 items-center justify-center rounded-full border border-[var(--border)]"
                    >
                      <TbArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                    </Link>
                  )}

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setConfirmDelete(project)}
                    aria-label={`Delete ${project.title}`}
                    title="Delete project"
                    className="btn-interactive inline-flex w-11 h-11 items-center justify-center rounded-full border border-[var(--border)] text-red-600 hover:border-red-500 hover:bg-red-500/10 dark:text-red-400 disabled:opacity-50"
                  >
                    <TbTrash className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Delete confirmation modal */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            key="delete-dialog-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: MOTION_EASE }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.24, ease: MOTION_EASE }}
              className="w-full max-w-md rounded-[20px] bg-[var(--background)] border border-[var(--border)] p-6 space-y-5"
            >
              <h2 id="delete-dialog-title" className="font-editorial text-2xl">
                Delete &ldquo;{confirmDelete.title}&rdquo;?
              </h2>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                This permanently deletes the project, its gallery records, and its uploaded images from storage. This cannot be undone.
              </p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={!!busyId}
                  onClick={() => setConfirmDelete(null)}
                  className="btn-interactive btn-secondary rounded-full border border-[var(--border)] px-4 py-2 text-xs font-mono uppercase tracking-[0.12em]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!!busyId}
                  onClick={() => handleDelete(confirmDelete)}
                  className="btn-interactive btn-primary rounded-full bg-red-600 px-4 py-2 text-xs font-mono uppercase tracking-[0.12em] text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {busyId === confirmDelete.id ? "Deleting…" : "Confirm delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
