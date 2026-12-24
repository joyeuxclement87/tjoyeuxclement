'use client';

import { motion } from "motion/react";
import Link from "next/link";
import { TbArrowUpRight } from "react-icons/tb";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  return (
    <section className="flex min-h-[min(900px,100svh)] items-center bg-[var(--background)] text-[var(--foreground)] pt-28 pb-20 sm:py-28 lg:py-32 transition-colors duration-300">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="mx-auto max-w-5xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="mb-5 text-sm sm:text-base text-[var(--muted)]"
          >
            👋 Hello, I&apos;m
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.06, ease: EASE }}
            className="font-sans font-bold text-[clamp(3rem,8vw,7.5rem)] leading-[0.96] tracking-[-0.055em] text-[var(--foreground)]"
          >
            T. Joyeux Clement
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease: EASE }}
            className="mt-4 font-editorial italic text-[clamp(1.45rem,2.8vw,2.25rem)] leading-[1.2] text-[var(--accent)]"
          >
            Creative Designer &amp; Digital Builder
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: EASE }}
            className="mx-auto mt-6 max-w-xl text-[1.0625rem] sm:text-[1.1875rem] leading-[1.65] text-[var(--muted)]"
          >
            I turn ideas into thoughtful visuals, engaging videos and digital experiences.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3, ease: EASE }}
            className="mt-9 flex flex-col items-center gap-3.5 sm:flex-row sm:justify-center sm:gap-4"
          >
            <Link
              href="/contact"
              className="group btn-interactive btn-primary inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[var(--button-bg)] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--button-fg)] sm:w-auto"
            >
              <span>Let&apos;s work together</span>
              <TbArrowUpRight
                className="btn-arrow w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5"
                strokeWidth={1.75}
              />
            </Link>

            <Link
              href="/work"
              className="group btn-interactive btn-secondary inline-flex w-full items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/45 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[var(--foreground)] sm:w-auto"
            >
              <span>Explore my work</span>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
