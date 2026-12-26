"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { TbArrowLeft, TbArrowRight, TbX } from "react-icons/tb";
import { MOTION_EASE } from "@/components/ui/Reveal";

export interface LightboxImage {
  url: string;
  alt?: string;
  caption?: string;
  width?: number;
  height?: number;
}

type OpenImage = (url: string, trigger: HTMLElement) => void;
const ImageLightboxContext = createContext<OpenImage | null>(null);

export function ProjectImageLightboxProvider({
  images,
  children,
  title,
}: {
  images: LightboxImage[];
  children: ReactNode;
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const [highResolutionLoaded, setHighResolutionLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [naturalDimensions, setNaturalDimensions] = useState<{
    url: string;
    width: number;
    height: number;
  } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const openImage = useCallback<OpenImage>(
    (url, trigger) => {
      const index = images.findIndex((image) => image.url === url);
      if (index < 0) return;
      lastTrigger.current = trigger;
      setPreviewLoaded(false);
      setHighResolutionLoaded(false);
      setImageFailed(false);
      setNaturalDimensions(null);
      setActiveIndex(index);
    },
    [images]
  );
  const step = useCallback(
    (direction: 1 | -1) => {
      setPreviewLoaded(false);
      setHighResolutionLoaded(false);
      setImageFailed(false);
      setNaturalDimensions(null);
      setActiveIndex((current) => {
        if (current === null || images.length < 2) return current;
        return (current + direction + images.length) % images.length;
      });
    },
    [images.length]
  );

  const isOpen = activeIndex !== null;
  useEffect(() => {
    if (!isOpen) return;
    const bodyOverflow = document.body.style.overflow;
    const htmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight" && images.length > 1) {
        event.preventDefault();
        step(1);
      }
      if (event.key === "ArrowLeft" && images.length > 1) {
        event.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = htmlOverflow;
      window.removeEventListener("keydown", onKeyDown);
      lastTrigger.current?.focus();
    };
  }, [isOpen, images.length, step]);

  const current = activeIndex === null ? null : images[activeIndex];
  const learnedDimensions =
    current && naturalDimensions?.url === current.url ? naturalDimensions : null;
  const imageWidth =
    current?.width && current.width > 0
      ? current.width
      : learnedDimensions?.width ?? 1200;
  const imageHeight =
    current?.height && current.height > 0
      ? current.height
      : learnedDimensions?.height ?? 900;
  const imageAspect = imageWidth / imageHeight;
  const lightbox =
    typeof document !== "undefined"
      ? createPortal(
          <AnimatePresence>
            {current && (
              <motion.div
                key="lightbox-backdrop"
                role="dialog"
                aria-modal="true"
                aria-label={`${title} — image viewer`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: MOTION_EASE }}
                className="fixed inset-0 z-[300] flex flex-col bg-black/95 text-white"
                onClick={() => setActiveIndex(null)}
              >
                <header className="flex h-16 shrink-0 items-center justify-between px-5 sm:px-8">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/70">
                    {activeIndex! + 1} / {images.length}
                  </span>
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={() => setActiveIndex(null)}
                    className="btn-interactive btn-secondary inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 px-4 text-xs font-medium text-white"
                  >
                    <span>Close</span>
                    <TbX className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </header>

                <div
                  className="relative flex min-h-0 w-full flex-1 touch-pan-y items-center justify-center px-3 sm:px-12"
                  onTouchStart={(event) => {
                    touchStartX.current = event.touches[0]?.clientX ?? null;
                  }}
                  onTouchEnd={(event) => {
                    const startX = touchStartX.current;
                    touchStartX.current = null;
                    const endX = event.changedTouches[0]?.clientX;
                    if (startX === null || endX === undefined || images.length < 2) return;
                    const delta = endX - startX;
                    if (Math.abs(delta) > 48) step(delta < 0 ? 1 : -1);
                  }}
                >
                  {imageFailed ? (
                    <p role="status" className="text-sm text-white/75">This image could not be loaded.</p>
                  ) : (
                    <>
                      <motion.div
                        key={`frame-${current.url}`}
                        initial={{ opacity: 0.4, scale: 0.985 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.28, ease: MOTION_EASE }}
                        className="relative mx-auto max-h-full overflow-hidden rounded-card sm:rounded-frame"
                        style={{
                          aspectRatio: `${imageWidth} / ${imageHeight}`,
                          width: `min(100%, calc((100vh - 8rem) * ${imageAspect}))`,
                        }}
                        onClick={(event) => event.stopPropagation()}
                      >
                        <Image
                          key={`preview-${current.url}`}
                          src={current.url}
                          alt=""
                          aria-hidden="true"
                          fill
                          sizes="(max-width: 768px) 100vw, 80vw"
                          priority
                          onLoad={(event) => {
                            setPreviewLoaded(true);
                            if (!current.width || !current.height) {
                              const { naturalWidth, naturalHeight } = event.currentTarget;
                              if (naturalWidth > 0 && naturalHeight > 0) {
                                setNaturalDimensions({
                                  url: current.url,
                                  width: naturalWidth,
                                  height: naturalHeight,
                                });
                              }
                            }
                          }}
                          onError={() => setPreviewLoaded(true)}
                          className={`object-contain transition-opacity duration-150 ${
                            highResolutionLoaded ? "opacity-0" : "opacity-100"
                          }`}
                        />
                        {previewLoaded && (
                          <Image
                            key={`original-${current.url}`}
                            src={current.url}
                            alt={current.alt || title}
                            fill
                            sizes="(max-width: 768px) 100vw, 80vw"
                            unoptimized
                            priority
                            onLoad={() => setHighResolutionLoaded(true)}
                            onError={() => setImageFailed(true)}
                            className={`object-contain transition-opacity duration-150 ${
                              highResolutionLoaded ? "opacity-100" : "opacity-0"
                            }`}
                          />
                        )}
                      </motion.div>
                    </>
                  )}
                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous image"
                        onClick={(event) => {
                          event.stopPropagation();
                          step(-1);
                        }}
                        className="icon-circle absolute left-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white sm:left-6"
                      >
                        <TbArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next image"
                        onClick={(event) => {
                          event.stopPropagation();
                          step(1);
                        }}
                        className="icon-circle absolute right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white sm:right-6"
                      >
                        <TbArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>

                <footer
                  className="flex min-h-14 shrink-0 items-center justify-center px-5 py-3 text-center text-sm text-white/70"
                  onClick={(event) => event.stopPropagation()}
                >
                  {current.caption}
                </footer>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <ImageLightboxContext.Provider value={openImage}>
      {children}
      {lightbox}
    </ImageLightboxContext.Provider>
  );
}

export function ProjectImageTrigger({
  src,
  label,
  children,
  className = "",
}: {
  src: string;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  const openImage = useContext(ImageLightboxContext);

  return (
    <button
      type="button"
      aria-label={label}
      onClick={(event) => openImage?.(src, event.currentTarget)}
      className={`block w-full cursor-zoom-in rounded-card text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--background)] sm:rounded-frame ${className}`}
    >
      {children}
    </button>
  );
}

export function useProjectImageLightbox() {
  const openImage = useContext(ImageLightboxContext);
  if (!openImage) throw new Error("Project image triggers must be inside ProjectImageLightboxProvider.");
  return openImage;
}
