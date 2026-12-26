'use client';

export default function WorkError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="page-enter min-h-screen bg-[var(--background)] text-[var(--foreground)] pt-[9rem] px-6 sm:px-10 lg:px-14 xl:px-20 max-w-[1440px] mx-auto">
      <h1 className="font-editorial text-5xl leading-none tracking-[-0.025em]">Something went wrong.</h1>
      <p className="mt-4 text-[var(--muted)] max-w-md">This page couldn&apos;t be loaded. Please try again.</p>
      <button
        type="button"
        onClick={reset}
        className="btn-interactive btn-primary mt-8 inline-flex items-center min-h-11 rounded-full bg-[var(--button-bg)] px-6 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--button-fg)]"
      >
        Try again
      </button>
    </div>
  );
}
