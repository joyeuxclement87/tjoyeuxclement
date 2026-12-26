'use client';

import { useMemo, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import type { Project } from "@/types";
import { CATEGORIES, normalizeCategory } from "@/lib/project-utils";
import ProjectCard from "@/components/common/ProjectCard";
import ProjectsNotice from "@/components/common/ProjectsNotice";
import type { ProjectsStatus } from "@/lib/projects";
import { MOTION_EASE } from "@/components/ui/Reveal";

type GallerySegment =
  | { type: "masonry"; projects: Project[] }
  | { type: "featured"; project: Project };

const subscribeToViewport = (callback: () => void) => {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
};

const getViewportWidth = () => window.innerWidth;
const getServerViewportWidth = () => 0;

function splitIntoColumns<T>(items: T[], requestedColumns: number): T[][] {
  const columnCount = Math.min(items.length, requestedColumns);

  return Array.from({ length: columnCount }, (_, columnIndex) => {
    const start = Math.floor((columnIndex * items.length) / columnCount);
    const end = Math.floor(((columnIndex + 1) * items.length) / columnCount);
    return items.slice(start, end);
  });
}

function createGallerySegments(projects: Project[]): GallerySegment[] {
  const segments: GallerySegment[] = [];
  let masonryProjects: Project[] = [];

  for (const project of projects) {
    if (project.displaySize === "featured") {
      if (masonryProjects.length > 0) {
        segments.push({ type: "masonry", projects: masonryProjects });
        masonryProjects = [];
      }

      segments.push({ type: "featured", project });
    } else {
      masonryProjects.push(project);
    }
  }

  if (masonryProjects.length > 0) {
    segments.push({ type: "masonry", projects: masonryProjects });
  }

  return segments;
}

export default function WorkGrid({ projects, status = "ok" }: { projects: Project[]; status?: ProjectsStatus }) {
  const [active, setActive] = useState<string>("All");
  const viewportWidth = useSyncExternalStore(
    subscribeToViewport,
    getViewportWidth,
    getServerViewportWidth
  );
  const columnCount = viewportWidth >= 1280 ? 3 : viewportWidth >= 768 ? 2 : 1;
  const filters = ["All", ...CATEGORIES];

  const visible = useMemo(
    () => (active === "All" ? projects : projects.filter((p) => normalizeCategory(p) === active)),
    [projects, active]
  );
  const segments = useMemo(() => createGallerySegments(visible), [visible]);
  const priorityProjects = new Set(visible.slice(0, 2).map((project) => project.slug));

  const renderProject = (project: Project) => (
    <ProjectCard
      key={project.slug}
      project={project}
      sizes={
        project.displaySize === "featured"
          ? "(max-width: 768px) 100vw, 900px"
          : "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
      }
      priority={priorityProjects.has(project.slug)}
      editorial
      featuredSize={project.displaySize === "featured"}
      className="w-full"
    />
  );

  return (
    <div className="mx-auto max-w-[1440px] px-6 pb-20 sm:px-10 sm:pb-24 lg:px-14 lg:pb-28 xl:px-20">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: MOTION_EASE }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 sm:pb-12 border-b border-[var(--border)]"
      >
        <div>
          <h1 className="font-editorial text-[clamp(2.75rem,5.4vw,4.75rem)] leading-[0.95] tracking-[-0.025em] font-normal">
            All <em className="italic">work.</em>
          </h1>
          <p className="mt-4 max-w-xl text-[1rem] sm:text-[1.0625rem] leading-[1.6] text-[var(--muted)]">
            A visual archive across branding, graphic design, video, motion and web experiences.
          </p>
        </div>
        <motion.p
          key={visible.length}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: MOTION_EASE }}
          className="shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]"
          role="status"
          aria-live="polite"
        >
          {visible.length} {visible.length === 1 ? "project" : "projects"}
        </motion.p>
      </motion.div>

      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2 border-b border-[var(--border)] py-5">
        {filters.map((f) => {
          const on = active === f;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(f)}
              className={`relative min-h-11 overflow-hidden rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-[color,background-color,border-color,transform,box-shadow] duration-300 ease-editorial active:scale-[0.97] ${
                on
                  ? "border-[var(--button-bg)] text-[var(--button-fg)] shadow-[0_10px_22px_-16px_rgba(0,0,0,0.55)]"
                  : "border-[var(--border)] bg-[var(--surface)]/50 text-[var(--muted)] hover:-translate-y-0.5 hover:border-[var(--foreground)]/40 hover:bg-[var(--hover)] hover:text-[var(--foreground)]"
              }`}
            >
              {on && (
                <motion.span
                  layoutId="work-filter-pill"
                  transition={{ duration: 0.3, ease: MOTION_EASE }}
                  className="absolute inset-0 rounded-full bg-[var(--button-bg)] -z-0"
                />
              )}
              <span className="relative z-10">{f}</span>
            </button>
          );
        })}
      </div>

      {visible.length > 0 ? (
        <motion.div
          key={active}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: MOTION_EASE }}
          className="mt-10 sm:mt-14 flex flex-col gap-14"
        >
          {segments.map((segment, index) => {
            if (segment.type === "featured") {
              return <div key={segment.project.slug}>{renderProject(segment.project)}</div>;
            }

            const columns = splitIntoColumns(segment.projects, columnCount);

            return (
              <div
                key={`masonry-${index}`}
                className="grid items-start gap-x-8 lg:gap-x-12"
                style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
              >
                {columns.map((column, columnIndex) => (
                  <div key={columnIndex} className="flex min-w-0 flex-col gap-14">
                    {column.map(renderProject)}
                  </div>
                ))}
              </div>
            );
          })}
        </motion.div>
      ) : (
        <ProjectsNotice status={projects.length === 0 ? status : "ok"} filtered={projects.length > 0} />
      )}
    </div>
  );
}
