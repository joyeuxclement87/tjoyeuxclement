export default function Loading() {
  return (
    <div className="min-h-screen bg-[var(--background)] pt-[7rem]" role="status" aria-live="polite">
      <span className="sr-only">Loading work…</span>
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
        <div className="lg:col-span-7 aspect-[16/10] bg-[var(--surface)] border border-[var(--border)]" />
        <div className="lg:col-span-5 aspect-[4/5] bg-[var(--surface)] border border-[var(--border)]" />
      </div>
    </div>
  );
}
