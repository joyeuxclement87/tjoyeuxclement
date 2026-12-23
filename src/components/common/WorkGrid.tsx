'use client';

import { useMemo, useState } from "react";
import type { Project } from "@/types";
import { CATEGORIES, normalizeCategory } from "@/lib/project-utils";
import ProjectCard from "@/components/common/ProjectCard";
import ProjectsNotice from "@/components/common/ProjectsNotice";
import type { ProjectsStatus } from "@/lib/projects";

const SLOTS = [
  { span: "lg:col-span-7", aspect: "aspect-[16/10]", offset: "", sizes: "(max-width: 1024px) 100vw, 58vw" },
  { span: "lg:col-span-5", aspect: "aspect-[4/5]", offset: "lg:mt-14", sizes: "(max-width: 1024px) 100vw, 42vw" },
  { span: "lg:col-span-5", aspect: "aspect-[4/5]", offset: "", sizes: "(max-width: 1024px) 100vw, 42vw" },
  { span: "lg:col-span-7", aspect: "aspect-[16/10]", offset: "lg:mt-12", sizes: "(max-width: 1024px) 100vw, 58vw" },
  { span: "lg:col-span-6", aspect: "aspect-[4/3]", offset: "", sizes: "(max-width: 1024px) 100vw, 50vw" },
  { span: "lg:col-span-6", aspect: "aspect-[4/3]", offset: "lg:mt-8", sizes: "(max-width: 1024px) 100vw, 50vw" },
];

export default function WorkGrid({ projects, status = "ok" }: { projects: Project[]; status?: ProjectsStatus }) {
  const [active, setActive] = useState<string>("All");
  const filters = ["All", ...CATEGORIES];

  const visible = useMemo(
    () => (active === "All" ? projects : projects.filter((p) => normalizeCategory(p) === active)),
    [projects, active]
  );

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
      <div className="pb-10 sm:pb-12 border-b border-[var(--border)]">
        <h1 className="font-editorial text-[clamp(2.75rem,5.4vw,4.75rem)] leading-[0.95] tracking-[-0.025em] font-normal">
          All <em className="italic">work.</em>
        </h1>
        <p className="mt-4 max-w-xl text-[1rem] sm:text-[1.0625rem] leading-[1.6] text-[var(--muted)]">
          The complete portfolio: branding, graphic design, video, motion and web projects.
        </p>
      </div>

      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-x-7 gap-y-1 py-5">
        {filters.map((f) => {
          const on = active === f;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(f)}
              className={`relative py-2 text-[11px] font-mono uppercase tracking-[0.14em] transition-colors duration-300 ${
                on ? "text-[var(--foreground)]" : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              {f}
              <span
                aria-hidden
                className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-[var(--foreground)] transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`}
              />
            </button>
          );
        })}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {visible.length} {visible.length === 1 ? "project" : "projects"} shown
      </p>

      {visible.length > 0 ? (
        <div className="mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-x-8 lg:gap-x-12 gap-y-14 lg:gap-y-20 items-start">
          {visible.map((project, i) => {
            const slot = SLOTS[i % SLOTS.length];
            return (
              <ProjectCard
                key={project.slug}
                project={project}
                aspect={slot.aspect}
                sizes={slot.sizes}
                priority={i < 2}
                className={`${slot.span} ${slot.offset}`}
              />
            );
          })}
        </div>
      ) : (
        <ProjectsNotice status={projects.length === 0 ? status : "ok"} filtered={projects.length > 0} />
      )}
    </div>
  );
}
