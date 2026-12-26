"use client";

import Image from "next/image";
import type { ProjectImage, ProjectVideo } from "@/types";
import type { ProjectLayout } from "@/lib/project-utils";
import VideoPlayer from "@/components/project/VideoPlayer";
import { ProjectImageTrigger } from "@/components/project/ProjectImageLightbox";

type Item =
  | ({ kind: "image" } & ProjectImage)
  | ({ kind: "video" } & ProjectVideo);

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
  const items: Item[] = [
    ...images.map((i) => ({ kind: "image" as const, ...i })),
    ...videos.map((v) => ({ kind: "video" as const, ...v })),
  ].sort((a, b) => {
    if (a.sortOrder === undefined) return b.sortOrder === undefined ? 0 : 1;
    if (b.sortOrder === undefined) return -1;
    return a.sortOrder - b.sortOrder;
  });
  if (items.length === 0) return null;

  const columns: Record<ProjectLayout, string> = {
    graphic: "columns-1 md:columns-2",
    branding: "columns-1 md:columns-2",
    social: "columns-1 sm:columns-2 xl:columns-3",
    video: "columns-1 md:columns-2",
    web: "columns-1 lg:columns-2",
  };

  return (
    <>
      <ul className={`${columns[layout]} gap-x-6 lg:gap-x-10`}>
        {items.map((it, i) => (
          <li key={`${it.kind}-${it.url}-${i}`} className="mb-6 inline-block w-full break-inside-avoid lg:mb-10">
            <figure>
              {it.kind === "video" ? (
                <VideoPlayer
                  url={it.url}
                  title={it.title || `${title} — video ${i + 1}`}
                  poster={it.thumbnail}
                  width={it.width}
                  height={it.height}
                />
              ) : (
                <ProjectImageTrigger
                  src={it.url}
                  label={`View image ${i + 1} full size: ${it.alt || title}`}
                >
                  <span className="group block w-full overflow-hidden rounded-card border border-[var(--border)] bg-[var(--surface)] transition-[border-color,transform] duration-500 ease-editorial hover:-translate-y-0.5 hover:border-[var(--foreground)]/30 sm:rounded-frame">
                    <Image
                      src={it.url}
                      alt={it.alt || `${title} — image ${i + 1}`}
                      width={it.width && it.width > 0 ? it.width : 1200}
                      height={it.height && it.height > 0 ? it.height : 900}
                      quality={90}
                      loading="lazy"
                      sizes={
                        layout === "web"
                          ? "(max-width: 1024px) 100vw, (max-width: 1440px) 50vw, 720px"
                          : layout === "social"
                            ? "(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                            : "(max-width: 768px) 100vw, 50vw"
                      }
                      style={{ width: "100%", height: "auto" }}
                      className="block h-auto w-full object-contain transition-transform duration-500 ease-editorial group-hover:scale-[1.03]"
                    />
                  </span>
                </ProjectImageTrigger>
              )}
              {it.caption && (
                <figcaption className="mt-3 font-mono text-[11px] tracking-[0.06em] text-[var(--muted)]">{it.caption}</figcaption>
              )}
            </figure>
          </li>
        ))}
      </ul>
    </>
  );
}
