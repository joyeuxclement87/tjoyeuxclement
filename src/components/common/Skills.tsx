const groups = [
  {
    index: "01",
    title: "Design",
    items: ["Adobe Illustrator", "Photoshop", "InDesign", "After Effects", "Figma"],
  },
  {
    index: "02",
    title: "Development",
    items: ["Next.js / React", "TypeScript", "Tailwind CSS", "Motion", "Supabase"],
  },
  {
    index: "03",
    title: "Specialties",
    items: ["Brand identity", "UI/UX design", "Print design", "Typography", "Motion graphics"],
  },
];

export default function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="bg-[var(--background)] text-[var(--foreground)] py-20 sm:py-24 lg:py-32 border-b border-[var(--border)] transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 pb-10 sm:pb-12 border-b border-[var(--border)]">
          <h2
            id="skills-heading"
            className="lg:col-span-8 font-editorial text-[clamp(2.75rem,5.4vw,4.75rem)] leading-[0.95] tracking-[-0.025em] font-normal"
          >
            Tools of the <em className="italic">trade.</em>
          </h2>
          <p className="lg:col-span-4 lg:self-end text-[1rem] sm:text-[1.0625rem] leading-[1.6] text-[var(--muted)] max-w-md">
            The software and skills I use to take an idea from first sketch to finished piece.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-12 pt-10 sm:pt-12">
          {groups.map((g) => (
            <div key={g.title}>
              <div className="flex items-baseline gap-4 mb-5">
                <span className="font-mono text-[11px] tracking-[0.14em] text-[var(--accent)]">{g.index}</span>
                <h3 className="font-editorial text-[2rem] leading-none tracking-[-0.02em]">{g.title}</h3>
              </div>
              <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                {g.items.map((item) => (
                  <li key={item} className="py-3 text-[0.9375rem] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors duration-300">
                    {item}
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
