'use client';

import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ReactLenis } from 'lenis/react';

export default function LenisProvider({ children }: { children: React.ReactNode }) {
  // Smooth scrolling is disabled for visitors who prefer reduced motion.
  const [smooth, setSmooth] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setSmooth(!mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis root options={{ smoothWheel: smooth }}>
        {children}
      </ReactLenis>
    </MotionConfig>
  );
}
