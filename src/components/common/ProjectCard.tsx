import Image from "next/image";
import Link from "next/link";
import { TbPlayerPlay } from "react-icons/tb";
import type { Project } from "@/types";
import { normalizeCategory } from "@/lib/project-utils";

/** Large artwork frame + minimal metadata. Entire card links to the project page. */
export default function ProjectCard({
  project,
  aspect = "aspect-[4/3]",
  respectAspect = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  className = "",
}: {
  project: Project;
  aspect?: string;
  respectAspect?: boolean;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const category = project.displayCategory || normalizeCategory(project);
  const canonical = normalizeCategory(project);
  const isVideo =
    project.type === "video" ||
    !!project.videoUrl ||
    canonical === "Video editing" ||
    canonical === "Motion graphics";
  const isPdf = project.type === "pdf";
  const isWeb = canonical === "Web design";
  const isPosterOrSocial = canonical === "Graphic design" || canonical === "Social media design";
  const hasNaturalAspect = respectAspect && project.imageWidth && project.imageHeight;
  const fitClass = isPosterOrSocial && !hasNaturalAspect ? "object-contain" : "object-cover";

  return (
    <article className={`group ${className}`}>
      <Link
        href={`/work/${project.slug}`}
        className="block outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--background)]"
      >
        <div className="overflow-hidden rounded-[18px] sm:rounded-[20px] bg-[var(--surface)] border border-[var(--border)] transition-colors duration-300 group-hover:border-[var(--foreground)]/30">
          {isWeb && (
            <div
              aria-hidden="true"
              className="flex items-center gap-1.5 px-3.5 py-2 border-b border-[var(--border)] bg-[var(--background)]"
            >
              <span className="w-2 h-2 rounded-full bg-[var(--border)]" />
              <span className="w-2 h-2 rounded-full bg-[var(--border)]" />
              <span className="w-2 h-2 rounded-full bg-[var(--border)]" />
            </div>
          )}

          <div
            className={`relative w-full ${hasNaturalAspect ? "" : aspect} overflow-hidden`}
            style={hasNaturalAspect ? { aspectRatio: `${project.imageWidth} / ${project.imageHeight}` } : undefined}
          >
            {project.image ? (
              <Image
                src={project.image}
                alt={project.imageAlt || `${project.title} — ${category}`}
                fill
                quality={90}
                loading={priority ? undefined : "lazy"}
                sizes={sizes}
                priority={priority}
                className={`${fitClass} transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-focus-visible:scale-[1.03]`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-8 text-center">
                <span className="font-editorial text-3xl text-[var(--foreground)]/70">{project.title}</span>
              </div>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity duration-350 group-hover:opacity-100 group-focus-visible:opacity-100"
            />

            {isVideo && (
              <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--background)]/90 text-[var(--foreground)] border border-[var(--border)] font-mono text-[10px] uppercase tracking-[0.14em]">
                <TbPlayerPlay className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
                <span>{canonical === "Motion graphics" ? "Motion" : "Video"}</span>
              </span>
            )}

            {!isVideo && isPdf && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[var(--background)]/90 text-[var(--foreground)] border border-[var(--border)] font-mono text-[10px] uppercase tracking-[0.14em]">
                PDF
              </span>
            )}
          </div>
        </div>

        <div className="pt-4 sm:pt-5 flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-editorial text-[1.75rem] sm:text-[2rem] leading-[1.08] tracking-[-0.02em] text-[var(--foreground)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5">
              <span className="group-hover:italic transition-all duration-300">{project.title}</span>
              <span
                aria-hidden
                className="ml-2 inline-block text-[var(--muted)] text-[1.1rem] opacity-70 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--foreground)] group-focus-visible:opacity-100 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:text-[var(--foreground)]"
              >
                ↗
              </span>
            </h3>
            {project.year && (
              <span className="font-mono text-[11px] text-[var(--muted)] tracking-[0.12em] shrink-0">{project.year}</span>
            )}
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5">{category}</p>
        </div>
      </Link>
    </article>
  );
}
