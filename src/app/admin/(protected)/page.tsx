import Link from "next/link";
import { getAdminUser } from "@/lib/supabase-server";
import { storageUrl, type ProjectRow } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const admin = await getAdminUser();
  if (!admin) return null;

  const { data, error } = await admin.supabase
    .from("projects")
    .select("id,title,slug,category,project_year,cover_image_path,featured,published,sort_order,created_at")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  const projects = (data ?? []) as ProjectRow[];
  const total = projects.length;
  const published = projects.filter((p) => p.published).length;
  const drafts = total - published;
  const featured = projects.filter((p) => p.featured).length;

  const stats = [
    { label: "Total projects", value: total },
    { label: "Published", value: published },
    { label: "Drafts", value: drafts },
    { label: "Featured", value: featured },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
            Overview
          </p>
          <h1 className="mt-2 font-editorial text-4xl sm:text-5xl tracking-[-0.02em] leading-none">
            Portfolio <em className="italic">dashboard.</em>
          </h1>
        </div>
        <Link
          href="/admin/projects/new"
          className="btn-interactive btn-primary self-start sm:self-auto inline-flex items-center gap-2 rounded-full bg-[var(--button-bg)] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[var(--button-fg)]"
        >
          + Add project
        </Link>
      </div>

      {error && (
        <p role="alert" className="rounded-[18px] p-4 border border-red-500/40 text-sm text-red-600 dark:text-red-400">
          Failed to load projects: {error.message}
        </p>
      )}

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-[18px] p-5 bg-[var(--surface)] border border-[var(--border)]"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
              {s.label}
            </p>
            <p className="mt-3 font-editorial text-4xl sm:text-5xl leading-none">
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Projects */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            Recent projects
          </h2>
          <Link
            href="/admin/projects"
            className="text-xs font-mono uppercase tracking-[0.12em] hover:text-[var(--accent)] transition-colors"
          >
            Manage all →
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-[18px] p-10 border border-[var(--border)] bg-[var(--surface)] text-center">
            <p className="text-sm text-[var(--muted)]">
              No projects in Supabase yet. Add your first project to publish it to the site.
            </p>
            <Link
              href="/admin/projects/new"
              className="btn-interactive btn-primary mt-4 inline-flex items-center rounded-full bg-[var(--button-bg)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--button-fg)]"
            >
              Create first project
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--border)] overflow-hidden rounded-[18px] border border-[var(--border)]">
            {projects.slice(0, 6).map((p) => {
              const thumb = storageUrl(p.cover_image_path);
              return (
                <li key={p.id}>
                  <Link
                    href={`/admin/projects/${p.id}`}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-[var(--surface)]/70 transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-14 h-10 shrink-0 rounded-[10px] bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
                        {thumb && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={thumb} alt={p.title} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-editorial text-lg truncate">{p.title}</p>
                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
                          {p.category}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {p.featured && (
                        <span className="rounded-full px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.12em] border border-[var(--accent)]/40 text-[var(--accent)]">
                          Featured
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-[0.12em] border ${
                          p.published
                            ? "border-[var(--success)]/40 text-[var(--success)]"
                            : "border-[var(--border)] text-[var(--muted)]"
                        }`}
                      >
                        {p.published ? "Published" : "Draft"}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
