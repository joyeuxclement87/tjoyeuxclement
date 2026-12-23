'use client';

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";

const EASE = [0.22, 1, 0.36, 1] as const;

const disciplines = [
  {
    index: "01",
    title: "Graphic design",
    description: "Visual identities, branding, advertising creatives and digital graphics.",
  },
  {
    index: "02",
    title: "Video and motion",
    description: "Video editing, motion graphics, visual storytelling and content production.",
  },
  {
    index: "03",
    title: "Digital experiences",
    description: "Website design, frontend development and creative digital solutions.",
  },
];

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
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
      className="bg-[var(--background)] text-[var(--foreground)] py-20 sm:py-24 lg:py-32 border-b border-[var(--border)] transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 xl:gap-24 items-start">
          {/* ── Left: Portrait ── */}
          <motion.div
            ref={imageRef}
            {...reveal}
            transition={{ duration: 0.9, ease: EASE }}
            className="lg:col-span-5 w-full max-w-[460px] lg:max-w-none lg:sticky lg:top-28"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--surface)] border border-[var(--border)]">
              <motion.div
                style={{ y: imageY }}
                className="absolute inset-x-0 -inset-y-[6%]"
              >
                <Image
                  src="/about-image.jpg"
                  alt="T. Joyeux Clement"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-[50%_20%]"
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
              transition={{ duration: 0.6, ease: EASE }}
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--accent)] mb-5"
            >
              About
            </motion.p>

            <h2 className="font-editorial text-[clamp(2.75rem,5.4vw,4.75rem)] leading-[0.95] tracking-[-0.025em] font-normal">
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={{ y: "105%" }}
                  whileInView={{ y: "0%" }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.85, ease: EASE }}
                  className="block"
                >
                  Behind the <em className="italic">work.</em>
                </motion.span>
              </span>
            </h2>

            <motion.p
              {...reveal}
              transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
              className="mt-8 max-w-2xl font-editorial text-[1.6rem] sm:text-[1.9rem] leading-[1.25] tracking-[-0.01em] text-[var(--foreground)]"
            >
              I&apos;m Joyeux Clement, a multidisciplinary creative passionate about
              turning ideas into meaningful visual experiences.
            </motion.p>

            <motion.div
              {...reveal}
              transition={{ duration: 0.7, delay: 0.18, ease: EASE }}
              className="mt-6 max-w-xl space-y-4 text-[1rem] leading-[1.7] text-[var(--muted)]"
            >
              <p>
                I work across branding, print, posters, video and the web, making
                work that is clean, structured and easy to understand.
              </p>
              <p>
                Whether it&apos;s a logo, a poster or a complex website, I make
                sure every detail serves a purpose.
              </p>
            </motion.div>

            {/* Creative philosophy */}
            <motion.blockquote
              {...reveal}
              transition={{ duration: 0.7, delay: 0.24, ease: EASE }}
              className="mt-10 pl-5 border-l border-[var(--accent-dot)] max-w-xl"
            >
              <p className="font-editorial italic text-[1.35rem] sm:text-[1.5rem] leading-[1.3] text-[var(--foreground)]">
                &ldquo;Turn ideas into visuals that communicate clearly and look
                intentional.&rdquo;
              </p>
              <footer className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
                How I approach every project
              </footer>
            </motion.blockquote>

            {/* Disciplines */}
            <ul className="mt-14 border-t border-[var(--border)]">
              {disciplines.map((item, i) => (
                <motion.li
                  key={item.index}
                  {...reveal}
                  transition={{ duration: 0.6, delay: 0.05 + i * 0.08, ease: EASE }}
                  className="grid grid-cols-[2.5rem_1fr] sm:grid-cols-[3rem_14rem_1fr] gap-x-4 gap-y-1 py-6 border-b border-[var(--border)] items-baseline"
                >
                  <span className="font-mono text-[11px] tracking-widest text-[var(--accent)]">
                    {item.index}
                  </span>
                  <h3 className="font-editorial text-[1.6rem] leading-[1.1] tracking-[-0.015em] text-[var(--foreground)]">
                    {item.title}
                  </h3>
                  <p className="col-start-2 sm:col-start-3 text-[0.9375rem] leading-[1.6] text-[var(--muted)]">
                    {item.description}
                  </p>
                </motion.li>
              ))}
            </ul>

            {/* Contact CTA (no dedicated About page exists yet) */}
            <motion.div
              {...reveal}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
              className="mt-10"
            >
              <Link
                href="/contact"
                className="group editorial-link gap-2 pb-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--foreground)]"
              >
                <span>Let&apos;s collaborate</span>
                <ArrowUpRightIcon className="w-3.5 h-3.5 stroke-[1.75] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
