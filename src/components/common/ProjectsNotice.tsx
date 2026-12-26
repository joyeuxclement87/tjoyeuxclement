import type { ProjectsStatus } from "@/lib/projects";

/** Empty / error message shared by the home grid, /work and project pages. */
export default function ProjectsNotice({ status, filtered = false }: { status: ProjectsStatus; filtered?: boolean }) {
  if (status === "error") {
    return (
      <p role="alert" className="mt-14 max-w-md text-[var(--muted)]">
        The projects couldn&apos;t be loaded right now. Please refresh in a moment, or{" "}
        <a href="/contact" className="underline underline-offset-4 text-[var(--foreground)]">get in touch</a> and I&apos;ll
        send you my work directly.
      </p>
    );
  }
  return (
    <p className="mt-14 max-w-md text-[var(--muted)]">
      {filtered ? "No projects in this category yet." : "New work is on its way. Check back soon."}
    </p>
  );
}
