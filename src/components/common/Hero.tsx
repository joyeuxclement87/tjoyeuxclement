'use client';

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon } from "@heroicons/react/24/outline";

const disciplines = [
  { index: "01", label: "Graphic Design" },
  { index: "02", label: "Video Editing & Motion" },
  { index: "03", label: "Web & Digital Design" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Subtle vertical parallax on the portrait frame
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.04]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[var(--background)] text-[var(--foreground)] pt-[4.5rem] border-b border-[var(--border)] transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        {/* ── Tight, Memorable Asymmetric Hero Composition ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 xl:gap-16 items-center py-10 sm:py-12 lg:py-14 xl:py-16">
          {/* Left: Personal Introduction & CTAs */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE }}
              className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.18em] text-[var(--muted)] mb-5"
            >
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full bg-[var(--accent-dot)]"
              />
              <span>T. Joyeux Clement · Kigali, Rwanda</span>
            </motion.p>

            {/* Primary Editorial Headline */}
            <h1 className="font-editorial text-[clamp(3.1rem,6.6vw,6.25rem)] leading-[0.94] tracking-[-0.025em] text-[var(--foreground)] font-normal">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.8, delay: 0.06, ease: EASE }}
                  className="block"
                >
                  <em className="italic">Creative</em> thinking.
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-2">
                <motion.span
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.8, delay: 0.16, ease: EASE }}
                  className="block"
                >
                  Visual <em className="italic">execution.</em>
                </motion.span>
              </span>
            </h1>

            {/* Supporting Bio */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.3, ease: EASE }}
              className="mt-6 max-w-[33rem] text-[1.0625rem] sm:text-[1.125rem] leading-[1.6] text-[var(--muted)] font-normal"
            >
              I&apos;m Joyeux Clement, a multidisciplinary creative working across
              design, video and digital experiences.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.42, ease: EASE }}
              className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6"
            >
              <Link
                href="/work"
                className="group inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-[var(--button-bg)] text-[var(--button-fg)] text-xs font-medium uppercase tracking-[0.14em] transition-opacity duration-300 hover:opacity-85"
              >
                <span>Explore my work</span>
                <ArrowRightIcon className="w-4 h-4 stroke-[1.75] transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 py-3 px-1 text-xs font-medium uppercase tracking-[0.14em] text-[var(--foreground)] border-b border-[var(--border)] hover:border-[var(--foreground)] transition-colors duration-300"
              >
                <span>Let&apos;s collaborate</span>
                <ArrowUpRightIcon className="w-3.5 h-3.5 stroke-[1.75] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>
          </div>

          {/* Right: Proportioned Personal Portrait Frame */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.18, ease: EASE }}
            className="lg:col-span-5 w-full max-w-[340px] sm:max-w-[380px] lg:max-w-[390px] xl:max-w-[420px] lg:ml-auto"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--surface)] border border-[var(--border)]">
              <motion.div
                style={{ y: portraitY, scale: portraitScale }}
                className="relative w-full h-full"
              >
                <Image
                  src="/hero-image.png"
                  alt="Portrait of T. Joyeux Clement"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 420px"
                  className="object-cover object-top"
                />
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* ── Lean Single-Line Discipline Bar (keeps work close to the fold) ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.52, ease: EASE }}
          className="border-t border-[var(--border)] py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <ul className="flex flex-wrap items-center gap-x-8 gap-y-2.5">
            {disciplines.map((item) => (
              <li key={item.index} className="inline-flex items-baseline gap-2.5">
                <span className="font-mono text-[11px] text-[var(--accent)] tracking-widest">
                  {item.index}
                </span>
                <span className="text-[12px] font-medium uppercase tracking-[0.12em] text-[var(--foreground)]">
                  {item.label}
                </span>
              </li>
            ))}
          </ul>

          <a
            href="#work"
            className="hidden md:inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors duration-300 shrink-0"
          >
            <span>Selected Work</span>
            <ArrowRightIcon className="w-3.5 h-3.5 rotate-90 stroke-[1.75]" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
