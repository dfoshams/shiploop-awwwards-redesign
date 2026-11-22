import React from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

/** Thin gradient bar at the very top showing how far through the story you are. */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      className="fixed top-0 left-0 right-0 h-[3px] z-[70] origin-left bg-gradient-to-r from-sky-400 via-[#00F2FF] to-emerald-400 shadow-[0_0_12px_rgba(0,242,255,0.7)]"
      style={{ scaleX }}
    />
  );
};
