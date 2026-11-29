import React, { useRef } from 'react';
import { motion, useReducedMotion, useSpring } from 'motion/react';

/**
 * A gently magnetic wrapper for primary calls to action (desktop pointers
 * only). The element leans toward the cursor by a few pixels and springs back.
 */
export const Magnetic: React.FC<{ children: React.ReactNode; strength?: number; className?: string }> = ({ children, strength = 10, className }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 260, damping: 18, mass: 0.4 });
  const y = useSpring(0, { stiffness: 260, damping: 18, mass: 0.4 });
  const fine = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
  if (reduce || !fine) return <span className={className}>{children}</span>;
  return (
    <motion.span
      ref={ref}
      className={`inline-block ${className ?? ''}`}
      style={{ x, y }}
      onPointerMove={e => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        x.set(((e.clientX - (r.left + r.width / 2)) / r.width) * strength);
        y.set(((e.clientY - (r.top + r.height / 2)) / r.height) * strength * 0.6);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.span>
  );
};
