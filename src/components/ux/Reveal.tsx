import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

/**
 * Fades + lifts a whole section into view once. Only opacity and translate
 * are animated so that, once settled, Motion writes `transform: none` and
 * fixed-position children (modals, drawers) inside the section keep working.
 */
export const Reveal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
};
