import { ToolIcon } from "@/components/ui/ToolBadge";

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
      className="bg-[var(--background)] text-[var(--foreground)] py-20 sm:py-24 lg:py-28 transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="max-w-2xl mb-12 sm:mb-14">
          <h2
            id="skills-heading"
            className="font-editorial text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.96] tracking-[-0.025em] font-normal"
          >
            Tools &amp; <em className="italic">software</em>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {groups.map((g) => (
            <div key={g.title}>
              <div className="flex items-baseline gap-3 mb-6">
                <span className="font-mono text-[11px] tracking-[0.14em] text-[var(--accent)]">{g.index}</span>
                <h3 className="font-editorial text-[1.75rem] leading-none tracking-[-0.02em]">{g.title}</h3>
              </div>
              <ul className="flex flex-wrap gap-3">
                {g.items.map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border)] bg-[var(--surface-soft)]/70 px-4 py-2.5 text-[0.9375rem] text-[var(--foreground)]"
                  >
                    <ToolIcon name={item} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
