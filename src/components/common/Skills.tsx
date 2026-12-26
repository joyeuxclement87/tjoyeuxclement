import { ToolIcon } from "@/components/ui/ToolBadge";
import { Reveal } from "@/components/ui/Reveal";

const groups = [
  {
    index: "01",
    title: "Design & Motion",
    items: [
      "Adobe Photoshop",
      "Adobe Illustrator",
      "Adobe InDesign",
      "Adobe After Effects",
      "Adobe Premiere Pro",
      "Figma",
    ],
  },
  {
    index: "02",
    title: "Web & Development",
    items: [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Supabase",
    ],
  },
];

export default function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="section-sheet bg-[var(--background)] py-20 text-[var(--foreground)] transition-colors duration-300 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14 xl:px-20">
        <Reveal className="mb-10 flex flex-col gap-5 sm:mb-14 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div className="max-w-2xl">
            <p className="mb-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
              <span className="text-[var(--accent)]">04</span>
              <span aria-hidden="true">{"//"}</span>
              <span>What I use</span>
            </p>
            <h2
              id="skills-heading"
              className="font-editorial text-[clamp(2.5rem,5vw,4.25rem)] font-normal leading-[0.96] tracking-[-0.025em]"
            >
              Tools &amp; <em className="italic">software</em>
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {groups.map((g, groupIndex) => (
            <Reveal key={g.title} delay={groupIndex * 0.08} className="h-full">
              <div className="flex h-full flex-col rounded-frame border border-[var(--border)] bg-[var(--surface-soft)]/60 p-6 transition-[border-color,background-color] duration-300 ease-editorial hover:border-[var(--foreground)]/20 hover:bg-[var(--surface-soft)] sm:p-8">
                <div className="mb-6 flex items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[11px] tracking-[0.14em] text-[var(--accent)]">{g.index}</span>
                    <h3 className="font-editorial text-[1.75rem] leading-none tracking-[-0.02em]">{g.title}</h3>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
                    {g.items.length} tools
                  </span>
                </div>
                <ul className="flex flex-wrap gap-2.5 sm:gap-3">
                  {g.items.map((item) => (
                    <li
                      key={item}
                      className="group/chip inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--background)]/70 px-4 py-2.5 text-[0.9375rem] text-[var(--foreground)] transition-[transform,border-color,background-color,box-shadow] duration-300 ease-editorial hover:-translate-y-0.5 hover:border-[var(--foreground)]/35 hover:bg-[var(--background)] hover:shadow-[0_10px_20px_-14px_rgba(0,0,0,0.35)]"
                    >
                      <span className="inline-flex transition-transform duration-300 ease-editorial group-hover/chip:-rotate-6 group-hover/chip:scale-110">
                        <ToolIcon name={item} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
