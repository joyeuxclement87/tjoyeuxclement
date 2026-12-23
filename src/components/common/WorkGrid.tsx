'use client';

import { useMemo, useState } from "react";
import { motion } from "motion/react";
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

  const single = visible.length === 1;

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 sm:pb-12 border-b border-[var(--border)]">
        <div>
          <h1 className="font-editorial text-[clamp(2.75rem,5.4vw,4.75rem)] leading-[0.95] tracking-[-0.025em] font-normal">
            All <em className="italic">work.</em>
          </h1>
          <p className="mt-4 max-w-xl text-[1rem] sm:text-[1.0625rem] leading-[1.6] text-[var(--muted)]">
            A visual archive across branding, graphic design, video, motion and web experiences.
          </p>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] shrink-0" role="status" aria-live="polite">
          {visible.length} {visible.length === 1 ? "project" : "projects"}
        </p>
      </div>

      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2 py-5 border-b border-[var(--border)]">
        {filters.map((f) => {
          const on = active === f;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(f)}
              className={`relative px-4 py-2 rounded-full text-[11px] font-mono uppercase tracking-[0.12em] border transition-colors duration-250 ${
                on
                  ? "border-[var(--button-bg)] text-[var(--button-fg)]"
                  : "border-[var(--border)] bg-[var(--surface)]/50 text-[var(--muted)] hover:text-[var(--foreground)] hover:border-[var(--foreground)]/40"
              }`}
            >
              {on && (
                <motion.span
                  layoutId="work-filter-pill"
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 rounded-full bg-[var(--button-bg)] -z-0"
                />
              )}
              <span className="relative z-10">{f}</span>
            </button>
          );
        })}
      </div>

      {visible.length > 0 ? (
        <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-x-8 lg:gap-x-12 gap-y-14 lg:gap-y-20 items-start">
          {visible.map((project, i) => {
            const slot = SLOTS[i % SLOTS.length];
            return (
              <ProjectCard
                key={project.slug}
                project={project}
                aspect={slot.aspect}
                respectAspect={true}
                sizes={single ? "(max-width: 1024px) 100vw, 70vw" : slot.sizes}
                priority={i < 2}
                className={single ? "lg:col-span-8" : `${slot.span} ${slot.offset}`}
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
