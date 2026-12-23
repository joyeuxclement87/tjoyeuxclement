'use client';

import { ArrowUpIcon, ArrowDownTrayIcon } from "@heroicons/react/24/outline";

const btn =
  "w-11 h-11 inline-flex items-center justify-center rounded-full border border-[var(--border)] bg-[var(--background)]/90 backdrop-blur text-[var(--foreground)] hover:bg-[var(--button-bg)] hover:text-[var(--button-fg)] transition-colors duration-300";

export default function FloatingActions({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div className="fixed right-4 sm:right-6 lg:right-10 bottom-6 sm:bottom-8 z-40 flex flex-col gap-2">
      <a href="/cv.pdf" download className={btn} aria-label="Download CV (PDF)" title="Download CV">
        <ArrowDownTrayIcon className="w-5 h-5 stroke-[1.5]" />
      </a>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={btn}
        aria-label="Back to top"
        title="Back to top"
      >
        <ArrowUpIcon className="w-5 h-5 stroke-[1.5]" />
      </button>
    </div>
  );
}
