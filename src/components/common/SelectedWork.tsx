import Link from "next/link";
import { TbArrowUpRight } from "react-icons/tb";
import type { Project } from "@/types";
import ProjectCard from "@/components/common/ProjectCard";
import ProjectsNotice from "@/components/common/ProjectsNotice";
import type { ProjectsStatus } from "@/lib/projects";
import { Reveal } from "@/components/ui/Reveal";

export default function SelectedWork({ projects, status = "ok" }: { projects: Project[]; status?: ProjectsStatus }) {
  const items = projects.slice(0, 4);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="section-sheet bg-[var(--surface-soft)] text-[var(--foreground)] py-20 sm:py-24 lg:py-32 transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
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
            className="group cta-interactive cta-secondary self-start md:self-auto inline-flex items-center gap-3 px-6 text-xs font-medium shrink-0"
          >
            <span>View all projects</span>
            <TbArrowUpRight className="cta-arrow w-4 h-4" strokeWidth={1.75} />
          </Link>
        </Reveal>

        {items.length > 0 ? (
          <div className="mt-10 sm:mt-14 columns-1 md:columns-2 gap-x-8 lg:gap-x-12">
            {items.map((project, i) => (
              <Reveal
                key={project.slug}
                delay={Math.min(i * 0.06, 0.24)}
                className="mb-14 inline-block w-full break-inside-avoid align-top"
              >
                <ProjectCard
                  project={project}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority={i === 0}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <ProjectsNotice status={status} />
        )}
      </div>
    </section>
  );
}
