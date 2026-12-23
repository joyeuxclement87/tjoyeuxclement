'use client';

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { ProjectImage, ProjectVideo } from "@/types";
import type { ProjectLayout } from "@/lib/project-utils";
import VideoPlayer from "@/components/project/VideoPlayer";

type Item =
  | ({ kind: "image" } & ProjectImage)
  | ({ kind: "video" } & ProjectVideo);

function ratio(img: ProjectImage) {
  return img.width && img.height ? `${img.width} / ${img.height}` : "4 / 3";
}

function isPortrait(img: ProjectImage) {
  return !!(img.width && img.height && img.height > img.width * 1.1);
}

export default function ProjectGallery({
  title,
  layout,
  images = [],
  videos = [],
}: {
  title: string;
  layout: ProjectLayout;
  images?: ProjectImage[];
  videos?: ProjectVideo[];
}) {
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  const items: Item[] = [
    ...images.map((i) => ({ kind: "image" as const, ...i })),
    ...videos.map((v) => ({ kind: "video" as const, ...v })),
  ];
  const imageIdx = items.map((it, i) => (it.kind === "image" ? i : -1)).filter((i) => i >= 0);

  const step = useCallback(
    (dir: 1 | -1) =>
      setOpen((cur) => {
        if (cur === null) return cur;
        const pos = imageIdx.indexOf(cur);
        return imageIdx[(pos + dir + imageIdx.length) % imageIdx.length];
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [imageIdx.join(",")]
  );

  useEffect(() => {
    if (open === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
      lastTrigger.current?.focus();
    };
  }, [open, step]);

  if (items.length === 0) return null;

  const wrap: Record<ProjectLayout, string> = {
    // Artwork & mockups: balanced two-column flow, ratios preserved
    graphic: "grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10 items-start",
    // Brand systems: a big opener, then a mixed rhythm
    branding: "grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-start",
    // Campaign carousels: tight multi-column rhythm for squares/portraits
    social: "grid grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-8 items-start",
    // Video stills sit under the player in two columns
    video: "grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10 items-start",
    // Interface screenshots: one large frame at a time
    web: "grid grid-cols-1 gap-8 lg:gap-14",
  };

  const span = (i: number, it: Item) => {
    if (it.kind === "video") return layout === "social" ? "col-span-2 lg:col-span-3" : layout === "branding" ? "md:col-span-12" : "md:col-span-2";
    if (layout === "branding") {
      if (i === 0) return "md:col-span-12";
      return i % 3 === 1 ? "md:col-span-7" : i % 3 === 2 ? "md:col-span-5" : "md:col-span-12";
    }
    if (layout === "graphic" && i === 0 && items.length % 2 === 1 && !isPortrait(it)) return "md:col-span-2";
    return "";
  };

  const current = open !== null && items[open]?.kind === "image" ? (items[open] as ProjectImage) : null;

  return (
    <>
      <ul className={wrap[layout]}>
        {items.map((it, i) => (
          <li key={`${it.kind}-${it.url}-${i}`} className={span(i, it)}>
            <figure>
              {it.kind === "video" ? (
                <VideoPlayer url={it.url} title={it.title || `${title} — video ${i + 1}`} />
              ) : (
                <button
                  type="button"
                  aria-label={`View image ${i + 1} full size: ${it.alt || title}`}
                  onClick={(e) => {
                    lastTrigger.current = e.currentTarget;
                    setOpen(i);
                  }}
                  className="group relative block w-full overflow-hidden rounded-[20px] sm:rounded-[24px] bg-[var(--surface)] border border-[var(--border)] cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--background)]"
                  style={{ aspectRatio: ratio(it) }}
                >
                  <Image
                    src={it.url}
                    alt={it.alt || `${title} — image ${i + 1}`}
                    fill
                    quality={90}
                    loading="lazy"
                    sizes={layout === "web" ? "(max-width: 1440px) 100vw, 1440px" : layout === "social" ? "(max-width: 1024px) 50vw, 33vw" : "(max-width: 768px) 100vw, 50vw"}
                    className={`${(layout === "graphic" || layout === "social") && !(it.width && it.height) ? "object-contain" : "object-cover"} transition-transform duration-700 ease-out group-hover:scale-[1.02]`}
                  />
                </button>
              )}
              {it.caption && (
                <figcaption className="mt-3 font-mono text-[11px] tracking-[0.06em] text-[var(--muted)]">{it.caption}</figcaption>
              )}
            </figure>
          </li>
        ))}
      </ul>

      {current && open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} — full size image`}
          className="fixed inset-0 z-[200] flex flex-col bg-[var(--background)]/95 backdrop-blur-sm"
          onClick={() => setOpen(null)}
        >
          <div className="flex items-center justify-between px-5 sm:px-8 h-16 shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
            <span>
              {imageIdx.indexOf(open) + 1} / {imageIdx.length}
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(null)}
              className="min-h-11 px-3 text-[var(--foreground)] hover:opacity-70"
            >
              Close ✕
            </button>
          </div>
          <div className="relative flex-1 min-h-0 mx-4 sm:mx-16" onClick={(e) => e.stopPropagation()}>
            <Image
              src={current.url}
              alt={current.alt || title}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
          <div className="shrink-0 px-5 sm:px-8 py-4 flex items-center justify-between gap-4" onClick={(e) => e.stopPropagation()}>
            <p className="text-sm text-[var(--muted)] min-h-5">{current.caption}</p>
            {imageIdx.length > 1 && (
              <div className="flex gap-2 shrink-0">
                <button type="button" aria-label="Previous image" onClick={() => step(-1)} className="icon-circle w-11 h-11 rounded-full border border-[var(--border)]">←</button>
                <button type="button" aria-label="Next image" onClick={() => step(1)} className="icon-circle w-11 h-11 rounded-full border border-[var(--border)]">→</button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
