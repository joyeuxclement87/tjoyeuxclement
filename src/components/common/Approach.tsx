const steps = [
  { number: "01", title: "Understand", sub: "the idea" },
  { number: "02", title: "Design", sub: "the solution" },
  { number: "03", title: "Refine", sub: "for clarity" },
  { number: "04", title: "Deliver", sub: "with purpose" },
];

export default function Approach() {
  return (
    <section
      id="approach"
      aria-labelledby="approach-heading"
      className="bg-[var(--surface-soft)] text-[var(--foreground)] py-20 sm:py-24 lg:py-32 transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 pb-10 sm:pb-12 border-b border-[var(--border)]">
          <h2
            id="approach-heading"
            className="lg:col-span-8 font-editorial text-[clamp(2.75rem,5.4vw,4.75rem)] leading-[0.95] tracking-[-0.025em] font-normal"
          >
            How I <em className="italic">work.</em>
          </h2>
          <p className="lg:col-span-4 lg:self-end text-[1rem] sm:text-[1.0625rem] leading-[1.6] text-[var(--muted)] max-w-md">
            Every project is <span className="text-[var(--foreground)]">clear</span>,{" "}
            <span className="text-[var(--foreground)]">direct</span> and{" "}
            <span className="text-[var(--foreground)]">meaningful</span>.
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-10 pt-10 sm:pt-12">
          {steps.map((s) => (
            <li key={s.number} className="border-t border-[var(--border)] pt-5">
              <span className="font-mono text-[11px] tracking-[0.14em] text-[var(--accent)]">{s.number}</span>
              <p className="mt-3 font-editorial text-[2.25rem] leading-none tracking-[-0.02em]">{s.title}</p>
              <p className="mt-2 text-[0.9375rem] text-[var(--muted)]">{s.sub}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
