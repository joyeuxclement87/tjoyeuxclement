import Link from "next/link";
import { TbArrowUpRight } from "react-icons/tb";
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
  const single = items.length === 1;

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="bg-[var(--surface)]/45 text-[var(--foreground)] py-20 sm:py-24 lg:py-32 transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl">
            <h2
              id="work-heading"
              className="font-editorial text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.96] tracking-[-0.025em] font-normal"
            >
              Recent <em className="italic">projects</em>
            </h2>
          </div>
          <Link
            href="/work"
            className="group btn-interactive btn-secondary self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[var(--border)] bg-[var(--background)] text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--foreground)] shrink-0"
          >
            <span>View all projects</span>
            <TbArrowUpRight
              className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
            />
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
                  respectAspect={true}
                  sizes={single ? "(max-width: 1024px) 100vw, 70vw" : slot.sizes}
                  priority={i === 0}
                  className={single ? "lg:col-span-8" : `${slot.span} ${slot.offset}`}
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
