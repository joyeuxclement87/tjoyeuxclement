'use client';

import { useEffect, useId, useState } from "react";
import Image from "next/image";
import { TbPlayerPlay } from "react-icons/tb";
import { getVideoEmbed } from "@/lib/project-utils";

export default function VideoPlayer({
  url,
  title,
  poster,
  width,
  height,
  priority = false,
  className = "",
}: {
  url: string;
  title: string;
  poster?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
}) {
  const embed = getVideoEmbed(url);
  const playerId = useId();
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const isDrive = embed.kind === "iframe" && embed.src.startsWith("https://drive.google.com/file/d/");
  const playerSrc =
    embed.kind === "iframe" && isDrive
      ? `${embed.src}${embed.src.includes("?") ? "&" : "?"}autoplay=1`
      : embed.src;
  const aspectRatio = width && width > 0 && height && height > 0
    ? `${width} / ${height}`
    : "16 / 9";

  useEffect(() => {
    const onOtherPlayerStarted = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== playerId) {
        setActive(false);
        setLoading(false);
      }
    };
    window.addEventListener("portfolio-video-activated", onOtherPlayerStarted);
    return () => window.removeEventListener("portfolio-video-activated", onOtherPlayerStarted);
  }, [playerId]);

  function activatePlayer() {
    setFailed(false);
    setLoading(true);
    setActive(true);
    window.dispatchEvent(new CustomEvent("portfolio-video-activated", { detail: playerId }));
  }

  return (
    <figure>
      <div
        className={`group relative w-full overflow-hidden rounded-card border border-[var(--border)] bg-black transition-[border-color,box-shadow] duration-500 ease-editorial hover:border-[var(--foreground)]/30 sm:rounded-frame ${className}`}
        style={{ aspectRatio }}
      >
        {!active && (
          <div className="absolute inset-0">
            {poster ? (
              <Image
                src={poster}
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 80vw"
                priority={priority}
                loading={priority ? undefined : "lazy"}
                className="object-contain transition-transform duration-500 ease-editorial group-hover:scale-[1.03]"
              />
            ) : (
              <div className="absolute inset-0 bg-[var(--surface)]" />
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors duration-300 group-hover:bg-black/35">
              <button
                type="button"
                onClick={activatePlayer}
                aria-label={`Load video player: ${title}`}
                className="btn-interactive btn-primary inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--button-bg)] px-6 text-xs font-medium text-[var(--button-fg)]"
              >
                <TbPlayerPlay aria-hidden="true" className="h-4 w-4 transition-transform duration-300 ease-editorial group-hover:scale-110" strokeWidth={1.75} />
                Play video
              </button>
            </div>
          </div>
        )}
        {active && !failed && (
          <>
            {embed.kind === "iframe" ? (
              <iframe
                src={playerSrc}
                title={title}
                allow="autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
                onLoad={() => setLoading(false)}
                onError={() => {
                  setLoading(false);
                  setFailed(true);
                }}
                className="absolute inset-0 h-full w-full border-0"
              />
            ) : (
              <video
                src={embed.src}
                controls
                playsInline
                preload="none"
                poster={poster || undefined}
                aria-label={title}
                onLoadedData={() => setLoading(false)}
                onError={() => {
                  setLoading(false);
                  setFailed(true);
                }}
                className="absolute inset-0 h-full w-full object-contain"
              >
                Your browser does not support embedded video.
              </video>
            )}
            {loading && (
              <div role="status" className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45 text-sm text-white">
                Loading video…
              </div>
            )}
          </>
        )}
        {failed && (
          <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center text-sm text-white">
            <p>This video could not be loaded.</p>
            {isDrive && <p className="text-xs text-white/75">The owner must allow “Anyone with the link – Viewer.”</p>}
          </div>
        )}
      </div>
      {active && isDrive && (
        <figcaption className="mt-2 text-xs text-[var(--muted)]">
          If access is denied, the owner must set sharing to “Anyone with the link – Viewer.” If playback
          fails, try a browser-compatible H.264 MP4 file.
        </figcaption>
      )}
    </figure>
  );
}
