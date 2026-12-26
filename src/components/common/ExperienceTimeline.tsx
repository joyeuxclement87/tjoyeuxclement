import type { ExperienceEntry } from "@/types";
import type { ExperienceStatus } from "@/lib/experience";
import { Reveal } from "@/components/ui/Reveal";

export default function ExperienceTimeline({
  entries,
  status,
}: {
  entries: ExperienceEntry[];
  status: ExperienceStatus;
}) {
  if (!entries.length && status !== "error") return null;

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="bg-[var(--background)] pb-20 pt-10 text-[var(--foreground)] transition-colors duration-300 sm:pb-24 sm:pt-14 lg:pb-28 lg:pt-16"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14 xl:px-20">
        <Reveal>
          <header className="mb-10 grid grid-cols-1 gap-5 sm:mb-14 sm:grid-cols-[minmax(180px,0.7fr)_2fr] sm:items-end sm:gap-8">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
              <span className="text-[var(--accent)]">05</span>
              <span aria-hidden="true">{"//"}</span>
              <span>Where I&apos;ve been</span>
            </p>
            <h2
              id="experience-heading"
              className="font-editorial text-[clamp(2.5rem,5vw,4.25rem)] font-normal leading-[0.96] tracking-[-0.025em]"
            >
              Where I&apos;ve <em className="italic">been.</em>
            </h2>
          </header>
        </Reveal>

        {status === "error" ? (
          <p role="status" className="border-y border-[var(--border)] py-6 text-sm text-[var(--muted)]">
            Work history is temporarily unavailable.
          </p>
        ) : (
          <ol className="border-b border-[var(--border)]">
            {entries.map((entry, i) => (
              <li
                key={entry.id}
                className="border-t border-[var(--border)]"
              >
                <Reveal
                  delay={Math.min(i * 0.05, 0.25)}
                  className="group -mx-3 grid grid-cols-1 gap-3 rounded-card px-3 py-6 transition-colors duration-300 ease-editorial hover:bg-[var(--hover)] sm:-mx-5 sm:grid-cols-[minmax(180px,0.7fr)_2fr] sm:gap-8 sm:px-5 sm:py-8"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--accent)] transition-transform duration-300 ease-editorial group-hover:translate-x-0.5">
                    {entry.period}
                  </p>
                  <div>
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                      <h3 className="font-editorial text-[1.5rem] leading-[1.08] tracking-[-0.02em] transition-colors duration-300 ease-editorial group-hover:text-[var(--accent)] sm:text-[2rem]">
                        {entry.role}
                      </h3>
                      {entry.location && (
                        <p className="shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--muted)] sm:text-[11px]">
                          {entry.location}
                        </p>
                      )}
                    </div>
                    {entry.organization && (
                      <p className="mt-1 text-sm text-[var(--muted)]">{entry.organization}</p>
                    )}
                    {entry.description && (
                      <p className="mt-3 max-w-3xl text-[0.9375rem] leading-[1.65] text-[var(--muted)]">
                        {entry.description}
                      </p>
                    )}
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
