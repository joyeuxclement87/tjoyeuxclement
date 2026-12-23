import Link from "next/link";
import type { Project } from "@/types";
import ProjectCard from "@/components/common/ProjectCard";
import ProjectsNotice from "@/components/common/ProjectsNotice";
import type { ProjectsStatus } from "@/lib/projects";

// Alternating asymmetric slots keep the curated grid editorial, not uniform.
const SLOTS = [
  { span: "lg:col-span-7", aspect: "aspect-[16/10]", offset: "", sizes: "(max-width: 1024px) 100vw, 58vw" },
  { span: "lg:col-span-5", aspect: "aspect-[4/5]", offset: "lg:mt-14", sizes: "(max-width: 1024px) 100vw, 42vw" },
  { span: "lg:col-span-5", aspect: "aspect-[4/5]", offset: "", sizes: "(max-width: 1024px) 100vw, 42vw" },
  { span: "lg:col-span-7", aspect: "aspect-[16/10]", offset: "lg:mt-12", sizes: "(max-width: 1024px) 100vw, 58vw" },
];

export default function SelectedWork({ projects, status = "ok" }: { projects: Project[]; status?: ProjectsStatus }) {
  const items = projects.slice(0, 4);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="bg-[var(--background)] text-[var(--foreground)] py-20 sm:py-24 lg:py-32 border-b border-[var(--border)] transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 sm:pb-12 border-b border-[var(--border)]">
          <div className="max-w-xl">
            <h2
              id="work-heading"
              className="font-editorial text-[clamp(2.75rem,5.4vw,4.75rem)] leading-[0.95] tracking-[-0.025em] font-normal"
            >
              Selected <em className="italic">work.</em>
            </h2>
            <p className="mt-4 text-[1rem] sm:text-[1.0625rem] leading-[1.6] text-[var(--muted)]">
              A collection of ideas, visuals and experiences brought to life.
            </p>
          </div>
          <Link
            href="/work"
            className="editorial-link self-start md:self-auto gap-2 py-2 text-[11px] font-medium uppercase tracking-[0.16em] shrink-0"
          >
            View all work ↗
          </Link>
        </div>

        {items.length > 0 ? (
          <div className="mt-10 sm:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-x-8 lg:gap-x-12 gap-y-14 lg:gap-y-20 items-start">
            {items.map((project, i) => {
              const slot = SLOTS[i];
              return (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  aspect={slot.aspect}
                  sizes={slot.sizes}
                  className={`${slot.span} ${slot.offset}`}
                />
              );
            })}
          </div>
        ) : (
          <ProjectsNotice status={status} />
        )}
      </div>
    </section>
  );
}
