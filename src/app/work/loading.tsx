export default function Loading() {
  return (
    <div className="min-h-screen bg-[var(--background)] pt-[7rem]" role="status" aria-live="polite">
      <span className="sr-only">Loading work…</span>
      <div className="mx-auto grid max-w-[1440px] animate-pulse grid-cols-1 gap-8 px-6 sm:px-10 lg:grid-cols-12 lg:px-14 xl:px-20">
        <div className="aspect-[16/10] rounded-card border border-[var(--border)] bg-[var(--surface)] sm:rounded-frame lg:col-span-7" />
        <div className="aspect-[4/5] rounded-card border border-[var(--border)] bg-[var(--surface)] sm:rounded-frame lg:col-span-5" />
      </div>
    </div>
  );
}
