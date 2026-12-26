'use client';

import type { ReactNode } from "react";
import { motion } from "motion/react";

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;
export const MOTION_VIEWPORT = { once: true, margin: "-40px" } as const;

export function Reveal({
  children,
  className,
  delay = 0,
  y = 16,
  duration = 0.6,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  duration?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOTION_VIEWPORT}
      transition={{ duration, delay, ease: MOTION_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
