import { TbAlertCircle, TbPhotoOff } from "react-icons/tb";
import type { ProjectsStatus } from "@/lib/projects";

/** Empty / error message shared by the home grid, /work and project pages. */
export default function ProjectsNotice({ status, filtered = false }: { status: ProjectsStatus; filtered?: boolean }) {
  if (status === "error") {
    return (
      <div
        role="alert"
        className="page-enter mt-10 flex max-w-2xl items-start gap-3 rounded-frame border border-red-500/30 bg-[var(--surface-soft)]/60 p-6 text-sm leading-relaxed text-[var(--muted)] sm:mt-14"
      >
        <TbAlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" strokeWidth={1.75} aria-hidden="true" />
        <p>
          The projects couldn&apos;t be loaded right now. Please refresh in a moment, or{" "}
          <a href="/contact" className="editorial-link font-medium text-[var(--foreground)]">get in touch</a> and I&apos;ll
          send you my work directly.
        </p>
      </div>
    );
  }
  return (
    <div className="page-enter mt-10 flex flex-col items-center justify-center gap-4 rounded-frame border border-dashed border-[var(--border)] bg-[var(--surface-soft)]/50 px-6 py-14 text-center sm:mt-14">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--background)] text-[var(--muted)]">
        <TbPhotoOff className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <p className="max-w-md text-sm leading-relaxed text-[var(--muted)]">
        {filtered ? "No projects in this category yet." : "New work is on its way. Check back soon."}
      </p>
    </div>
  );
}
