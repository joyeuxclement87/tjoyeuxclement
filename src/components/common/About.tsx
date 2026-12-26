'use client';

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { TbArrowUpRight } from "react-icons/tb";
import { MOTION_EASE, MOTION_VIEWPORT } from "@/components/ui/Reveal";

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: MOTION_VIEWPORT,
};

export default function About() {
  const imageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: imageRef,
    offset: ["start end", "end start"],
  });
  // Restrained parallax inside the frame
  const imageY = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);

  return (
    <section
      id="about"
      className="section-sheet bg-[var(--background)] py-20 text-[var(--foreground)] transition-colors duration-300 sm:py-24 lg:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 xl:gap-24 items-start">
          {/* ── Left: Portrait ── */}
          <motion.div
            ref={imageRef}
            {...reveal}
            transition={{ duration: 0.9, ease: MOTION_EASE }}
            className="lg:col-span-5 w-full max-w-[460px] lg:max-w-none lg:sticky lg:top-28"
          >
            <div className="group relative aspect-[7/8] w-full overflow-hidden rounded-frame bg-[var(--surface)]">
              <motion.div
                style={{ y: imageY }}
                className="absolute inset-x-0 -inset-y-[6%]"
              >
                <Image
                  src="/about-image.jpg"
                  alt="T. Joyeux Clement"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-[50%_20%] transition-transform duration-700 ease-editorial group-hover:scale-[1.035]"
                />
              </motion.div>
            </div>
            <div className="flex items-center justify-between pt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
              <span>T. Joyeux Clement</span>
              <span>Kigali, Rwanda</span>
            </div>
          </motion.div>

          {/* ── Right: Introduction ── */}
          <div className="lg:col-span-7 flex flex-col">
            <motion.p
              {...reveal}
              transition={{ duration: 0.6, ease: MOTION_EASE }}
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--accent)] mb-5"
            >
              About
            </motion.p>

            <h2 className="font-editorial text-[clamp(2.75rem,5.4vw,4.75rem)] leading-[0.95] tracking-[-0.025em] font-normal">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={{ y: "105%" }}
                  whileInView={{ y: "0%" }}
                  viewport={MOTION_VIEWPORT}
                  transition={{ duration: 0.85, ease: MOTION_EASE }}
                  className="block"
                >
                  Behind the <em className="italic">work.</em>
                </motion.span>
              </span>
            </h2>

            <motion.p
              {...reveal}
              transition={{ duration: 0.7, delay: 0.1, ease: MOTION_EASE }}
              className="mt-8 max-w-2xl font-editorial text-[1.6rem] sm:text-[1.9rem] leading-[1.25] tracking-[-0.01em] text-[var(--foreground)]"
            >
              I&apos;m Joyeux Clement, a multidisciplinary creative passionate about
              turning ideas into meaningful visual experiences.
            </motion.p>

            <motion.div
              {...reveal}
              transition={{ duration: 0.7, delay: 0.16, ease: MOTION_EASE }}
              className="mt-6 max-w-xl space-y-4 text-[1rem] leading-[1.7] text-[var(--muted)]"
            >
              <p>
                Working across branding, print, video and the web, I focus on
                turning ideas into visuals that communicate clearly and look
                intentional.
              </p>
              <p>
                Whether it&apos;s a brand identity, a campaign film or a website,
                every detail is built to serve a clear purpose.
              </p>
            </motion.div>

            {/* Work & Contact CTAs */}
            <motion.div
              {...reveal}
              transition={{ duration: 0.6, delay: 0.22, ease: MOTION_EASE }}
              className="mt-10 flex flex-wrap items-center gap-4"
            >
              <Link
                href="/work"
                className="group cta-interactive cta-primary inline-flex items-center gap-4 pl-6 pr-1.5 text-xs font-medium"
              >
                <span>View my work</span>
                <span className="cta-primary-arrow inline-flex shrink-0 items-center justify-center">
                  <TbArrowUpRight className="cta-arrow w-4 h-4" strokeWidth={1.75} />
                </span>
              </Link>
              <Link
                href="/contact"
                className="group cta-interactive cta-secondary inline-flex items-center gap-3 px-6 text-xs font-medium"
              >
                <span>Get in touch</span>
                <TbArrowUpRight className="cta-arrow w-4 h-4" strokeWidth={1.75} />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
