'use client';

import { motion } from "motion/react";
import { TbArrowUp, TbDownload } from "react-icons/tb";
import { MOTION_EASE } from "@/components/ui/Reveal";

const btn =
  "group icon-circle inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--background)]/90 text-[var(--foreground)] shadow-float backdrop-blur-md";

export default function FloatingActions({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, delay: 0.35, ease: MOTION_EASE }}
      className="fixed bottom-6 right-4 z-40 flex flex-col gap-2.5 sm:bottom-8 sm:right-6 lg:right-10"
    >
      <a href="/cv.pdf" download className={btn} aria-label="Download CV (PDF)" title="Download CV">
        <TbDownload
          className="h-5 w-5 transition-transform duration-300 ease-editorial group-hover:translate-y-0.5"
          strokeWidth={1.75}
        />
      </a>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={btn}
        aria-label="Back to top"
        title="Back to top"
      >
        <TbArrowUp
          className="h-5 w-5 transition-transform duration-300 ease-editorial group-hover:-translate-y-0.5"
          strokeWidth={1.75}
        />
      </button>
    </motion.div>
  );
}
