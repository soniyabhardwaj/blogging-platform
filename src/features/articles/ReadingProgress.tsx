import { motion, useScroll, useSpring } from 'motion/react';
import type { RefObject } from 'react';

/**
 * Thin vermilion bar showing how far through the story you are.
 * Tracks the article element only, so comments don't count as "reading".
 */
export function ReadingProgress({ target }: { target: RefObject<HTMLElement | null> }) {
  const { scrollYProgress } = useScroll({ target, offset: ['start 64px', 'end end'] });
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 40, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-accent"
    />
  );
}
