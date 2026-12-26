'use client';

import { motion } from "motion/react";
import Link from "next/link";
import { TbArrowUpRight } from "react-icons/tb";
import { MOTION_EASE } from "@/components/ui/Reveal";

export default function Hero() {
  return (
    <section className="relative flex min-h-[min(900px,100svh)] items-center overflow-hidden bg-[var(--background)] pt-28 pb-24 text-[var(--foreground)] transition-colors duration-300 sm:py-28 lg:py-32">
      {/* Soft, slowly drifting ambient shapes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="animate-float-slow absolute -left-24 top-24 h-64 w-64 rounded-full bg-[var(--accent-dot)]/10 blur-3xl sm:h-80 sm:w-80" />
        <div className="animate-float-slower absolute -right-24 bottom-16 h-72 w-72 rounded-full bg-[var(--accent)]/10 blur-3xl sm:h-96 sm:w-96" />
        <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--border)]/60 sm:h-[680px] sm:w-[680px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="mx-auto max-w-5xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: MOTION_EASE }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-soft)]/70 px-4 py-1.5 text-sm text-[var(--muted)] backdrop-blur-sm sm:text-base"
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--accent-dot)]" />
            👋 Hello, I&apos;m
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.06, ease: MOTION_EASE }}
            className="font-sans font-bold text-[clamp(3rem,8vw,7.5rem)] leading-[0.96] tracking-[-0.055em] text-[var(--foreground)]"
          >
            T. Joyeux Clement
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease: MOTION_EASE }}
            className="mt-4 font-editorial italic text-[clamp(1.45rem,2.8vw,2.25rem)] leading-[1.2] text-[var(--accent)]"
          >
            Creative Designer &amp; Digital Builder
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: MOTION_EASE }}
            className="mx-auto mt-6 max-w-xl text-[1.0625rem] sm:text-[1.1875rem] leading-[1.65] text-[var(--muted)]"
          >
            I turn ideas into thoughtful visuals, engaging videos and digital experiences.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3, ease: MOTION_EASE }}
            className="mt-9 flex flex-col items-center gap-3.5 sm:flex-row sm:justify-center sm:gap-4"
          >
            <Link
              href="/contact"
              className="group cta-interactive cta-primary inline-flex w-full items-center justify-center gap-4 pl-6 pr-1.5 text-xs font-medium sm:w-auto"
            >
              <span>Let&apos;s work together</span>
              <span className="cta-primary-arrow inline-flex shrink-0 items-center justify-center">
                <TbArrowUpRight className="cta-arrow w-4 h-4" strokeWidth={1.75} />
              </span>
            </Link>

            <Link
              href="/work"
              className="group cta-interactive cta-secondary inline-flex w-full items-center justify-center gap-3 px-6 text-xs font-medium sm:w-auto"
            >
              <span>Explore my work</span>
              <TbArrowUpRight className="cta-arrow w-4 h-4" strokeWidth={1.75} />
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Scroll cue */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.55, ease: MOTION_EASE }}
        className="pointer-events-none absolute bottom-11 left-1/2 z-10 hidden -translate-x-1/2 sm:block"
      >
        <span className="flex h-10 w-6 items-start justify-center rounded-full border border-[var(--border)] p-1.5">
          <motion.span
            animate={{ y: [0, 10, 0], opacity: [1, 0.35, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="block h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
          />
        </span>
      </motion.div>
    </section>
  );
}
