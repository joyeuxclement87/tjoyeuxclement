import { getVideoEmbed } from "@/lib/project-utils";

export default function VideoPlayer({
  url,
  title,
  poster,
  className = "",
}: {
  url: string;
  title: string;
  poster?: string;
  className?: string;
}) {
  const embed = getVideoEmbed(url);
  return (
    <div className={`relative w-full aspect-video bg-black ${className}`}>
      {embed.kind === "iframe" ? (
        <iframe
          src={embed.src}
          title={title}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 w-full h-full border-0"
        />
      ) : (
        <video
          src={embed.src}
          controls
          playsInline
          preload="metadata"
          poster={poster || undefined}
          aria-label={title}
          className="absolute inset-0 w-full h-full object-contain"
        >
          Your browser does not support embedded video.
        </video>
      )}
    </div>
  );
}
