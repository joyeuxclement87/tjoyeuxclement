import Image from "next/image";
import Link from "next/link";
import { TbPlayerPlay } from "react-icons/tb";
import type { Project } from "@/types";
import { normalizeCategory } from "@/lib/project-utils";

/** Large artwork frame + minimal metadata. Entire card links to the project page. */
export default function ProjectCard({
  project,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  editorial = false,
  featuredSize = false,
  className = "",
}: {
  project: Project;
  sizes?: string;
  priority?: boolean;
  editorial?: boolean;
  featuredSize?: boolean;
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
  const imageWidth = project.imageWidth && project.imageWidth > 0 ? project.imageWidth : 1200;
  const imageHeight = project.imageHeight && project.imageHeight > 0 ? project.imageHeight : 900;
  const articleClass = featuredSize
    ? "block w-full max-w-[min(100%,900px)] mx-auto mb-14"
    : className;

  return (
    <article
      className={`group ${articleClass}`}
      style={featuredSize ? { columnSpan: "all" } : undefined}
    >
      <Link
        href={`/work/${project.slug}`}
        className="block outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--background)]"
      >
        <div
          className={`overflow-hidden rounded-[18px] sm:rounded-[20px] ${
            editorial
              ? ""
              : "bg-[var(--surface)] border border-[var(--border)] transition-colors duration-300 group-hover:border-[var(--foreground)]/30"
          }`}
        >
          {isWeb && !editorial && (
            <div
              aria-hidden="true"
              className="flex items-center gap-1.5 px-3.5 py-2 border-b border-[var(--border)] bg-[var(--background)]"
            >
              <span className="w-2 h-2 rounded-full bg-[var(--border)]" />
              <span className="w-2 h-2 rounded-full bg-[var(--border)]" />
              <span className="w-2 h-2 rounded-full bg-[var(--border)]" />
            </div>
          )}

          <div className="relative w-full overflow-hidden">
            {project.image ? (
              <Image
                src={project.image}
                alt={project.imageAlt || `${project.title} — ${category}`}
                width={imageWidth}
                height={imageHeight}
                quality={90}
                loading={priority ? undefined : "lazy"}
                sizes={sizes}
                priority={priority}
                style={{ width: "100%", height: "auto" }}
                className="block h-auto w-full object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] group-focus-visible:scale-[1.03]"
              />
            ) : (
              <div className="w-full min-h-64 flex items-center justify-center p-8 text-center">
                <span className="font-editorial text-3xl text-[var(--foreground)]/70">{project.title}</span>
              </div>
            )}

            {!editorial && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity duration-350 group-hover:opacity-100 group-focus-visible:opacity-100"
              />
            )}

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
          {editorial && project.line && (
            <p className="mt-1 text-sm leading-[1.55] text-[var(--muted)]">{project.line}</p>
          )}
        </div>
      </Link>
    </article>
  );
}
