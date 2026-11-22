import React, { useEffect, useRef } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';

/**
 * Animated display of a number that the model has ALREADY calculated.
 *
 * - The final frame is always exactly `format(value)` — the same formatter the
 *   original code used — so no figure on the site changes.
 * - Counts up the first time it scrolls into view, then glides between values
 *   whenever the input changes (e.g. a slider moves).
 * - Intermediate frames are rounded to the same number of decimals as the
 *   target, so they never show spurious precision.
 */
export const AnimatedNumber: React.FC<{
  value: number;
  format?: (n: number) => string;
  className?: string;
}> = ({ value, format = n => n.toFixed(2), className }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef<number | null>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -8% 0px' });
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const finalText = format(value);
    if (!inView || reduce || !Number.isFinite(value)) {
      el.textContent = finalText;
      if (inView) shown.current = value;
      return;
    }
    const from = shown.current ?? 0;
    shown.current = value;
    if (from === value) { el.textContent = finalText; return; }

    const decimals = (finalText.split('.')[1] ?? '').replace(/[^0-9]/g, '').length;
    const p = Math.pow(10, decimals);
    const controls = animate(from, value, {
      duration: from === 0 ? 1.1 : 0.45,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: v => { el.textContent = format(Math.round(v * p) / p); },
      onComplete: () => { el.textContent = finalText; },
    });
    return () => { controls.stop(); el.textContent = finalText; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, inView, reduce]);

  // Rendered text is the exact final value; the effect animates in-between frames.
  return <span ref={ref} className={`tabular-nums ${className ?? ''}`}>{format(value)}</span>;
};
