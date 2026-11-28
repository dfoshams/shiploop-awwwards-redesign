import React from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useProgressRange } from './useProgressRange';

/**
 * Voyage progress: a thin gradient wake across the top of the page with a
 * small rotor ship sailing at its head as you scroll through the story.
 */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  const left = useTransform(p, v => `calc(${(v * 100).toFixed(3)}% - 30px)`);
  const opacity = useProgressRange(p, [0, 0.01], [0, 1]);

  return (
    <>
      <motion.div
        aria-hidden
        className="fixed top-0 left-0 right-0 h-[3px] z-[70] origin-left bg-gradient-to-r from-sky-400/40 via-[#22D3EE] to-emerald-300"
        style={{ scaleX: p }}
      />
      <motion.div aria-hidden className="fixed top-[-3px] z-[71] pointer-events-none hidden sm:block" style={{ left, opacity }}>
        <svg width="34" height="14" viewBox="0 0 34 14">
          {/* rotors */}
          {[11, 16, 21].map(x => <rect key={x} x={x} y="1" width="2.4" height="7" rx="0.8" fill="#E2E8F0" />)}
          {/* house + hull */}
          <rect x="3" y="4" width="5" height="5" fill="#F8FAFC" />
          <path d="M1 9 H33 L30 13 H3 Z" fill="#22D3EE" />
          <path d="M1 9 H33" stroke="#fff" strokeWidth="0.6" />
        </svg>
      </motion.div>
    </>
  );
};
