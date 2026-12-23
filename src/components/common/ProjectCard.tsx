import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/types";
import { normalizeCategory } from "@/lib/project-utils";

/** Large artwork frame + minimal metadata. Entire card links to the project page. */
export default function ProjectCard({
  project,
  aspect = "aspect-[4/3]",
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  className = "",
}: {
  project: Project;
  aspect?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const category = project.displayCategory || normalizeCategory(project);
  const isVideo = project.type === "video" || !!project.videoUrl;
  const isPdf = project.type === "pdf";

  return (
    <article className={`group ${className}`}>
      <Link
        href={`/work/${project.slug}`}
        className="block outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--background)]"
      >
        <div className={`relative w-full ${aspect} overflow-hidden bg-[var(--surface)] border border-[var(--border)]`}>
          {project.image ? (
            <Image
              src={project.image}
              alt={project.imageAlt || `${project.title} — ${category}`}
              fill
              sizes={sizes}
              priority={priority}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8 text-center">
              <span className="font-editorial text-3xl text-[var(--foreground)]/70">{project.title}</span>
            </div>
          )}
          {(isVideo || isPdf) && (
            <span className="absolute top-4 left-4 px-2.5 py-1 bg-[var(--background)]/90 text-[var(--foreground)] border border-[var(--border)] font-mono text-[10px] uppercase tracking-[0.16em]">
              {isPdf ? "PDF" : "Video"}
            </span>
          )}
        </div>

        <div className="pt-4 sm:pt-5 flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-editorial text-[1.75rem] sm:text-[2rem] leading-[1.08] tracking-[-0.02em] text-[var(--foreground)]">
              <span className="group-hover:italic transition-all duration-300">{project.title}</span>
              <span aria-hidden className="ml-2 inline-block text-[var(--muted)] text-[1.1rem] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--foreground)]">↗</span>
            </h3>
            {project.year && (
              <span className="font-mono text-[11px] text-[var(--muted)] tracking-[0.12em] shrink-0">{project.year}</span>
            )}
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">{category}</p>
        </div>
      </Link>
    </article>
  );
}
