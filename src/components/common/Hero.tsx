'use client';

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { TbArrowUpRight, TbHandStop } from "react-icons/tb";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.03]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[var(--background)] text-[var(--foreground)] pt-24 sm:pt-28 pb-16 sm:pb-24 lg:pb-28 transition-colors duration-300"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 xl:gap-20 items-center">
          {/* Left: Clean Personal Introduction */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="inline-flex items-center gap-2 text-sm text-[var(--muted)] mb-4"
            >
              <TbHandStop className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.75} aria-hidden="true" />
              <span>Hello, I&apos;m</span>
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.06, ease: EASE }}
              className="font-editorial text-[clamp(3rem,6vw,5.5rem)] leading-[0.96] tracking-[-0.025em] text-[var(--foreground)] font-normal"
            >
              T. Joyeux Clement
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: EASE }}
              className="mt-3 font-editorial italic text-[clamp(1.35rem,2.4vw,1.9rem)] leading-[1.2] text-[var(--accent)]"
            >
              Creative designer and digital builder.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.22, ease: EASE }}
              className="mt-5 max-w-[32rem] text-[1.0625rem] sm:text-[1.125rem] leading-[1.65] text-[var(--muted)]"
            >
              Working across graphic design, branding, video, motion and web experiences from Kigali, Rwanda.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.3, ease: EASE }}
              className="mt-8"
            >
              <Link
                href="/contact"
                className="group btn-interactive btn-primary inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[var(--button-bg)] text-[var(--button-fg)] text-xs font-medium uppercase tracking-[0.14em]"
              >
                <span>Get in touch</span>
                <TbArrowUpRight
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5"
                  strokeWidth={1.75}
                />
              </Link>
            </motion.div>
          </div>

          {/* Right: Portrait Frame (natural 1000x872 landscape aspect) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.14, ease: EASE }}
            className="lg:col-span-6 w-full max-w-[540px] lg:max-w-none lg:ml-auto"
          >
            <div className="relative aspect-[1000/872] w-full overflow-hidden rounded-[24px] bg-[var(--surface)]">
              <motion.div
                style={{ y: portraitY, scale: portraitScale }}
                className="relative w-full h-full"
              >
                <Image
                  src="/hero-image.png"
                  alt="Portrait of T. Joyeux Clement"
                  fill
                  priority
                  quality={92}
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover object-[50%_20%]"
                />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
