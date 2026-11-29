import React, { useLayoutEffect, useRef } from 'react';
import { motion, MotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { director, type Mode, type StageFrame } from '../stage/director';
import { useProgressRange } from '../components/ux/useProgressRange';
import { CHAPTER_BY_ID } from '../data/storyGuide';

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** Register this chapter's keyframes with the vessel stage. */
export function useStageFrames(ref: React.RefObject<HTMLElement | null>, key: string, frames: StageFrame[], mode: Mode = 'pin') {
  useLayoutEffect(() => {
    if (!ref.current) return;
    return director.register(key, ref.current, frames, mode);
    // frames are module-level constants
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, mode]);
}

/** 0 → 1 progress through a pinned (sticky) chapter. */
export function usePinProgress(ref: React.RefObject<HTMLElement | null>) {
  return useScroll({ target: ref as React.RefObject<HTMLElement>, offset: ['start start', 'end end'] }).scrollYProgress;
}

/**
 * One "beat" of a pinned scene: fades and rises in over [from, from+fade],
 * holds, and leaves over [to-fade, to]. A beat that starts at 0 is visible
 * from the first frame; one that ends at 1 stays.
 */
export const Beat: React.FC<{
  p: MotionValue<number>;
  from: number;
  to: number;
  fade?: number;
  className?: string;
  children: React.ReactNode;
  interactive?: boolean;
  as?: 'div' | 'section';
  label?: string;
}> = ({ p, from, to, fade = 0.045, className, children, interactive, label }) => {
  const reduce = useReducedMotion();
  const input: number[] = [];
  const op: number[] = [];
  const y: number[] = [];
  if (from <= 0) { input.push(0); op.push(1); y.push(0); }
  else { input.push(from, from + fade); op.push(0, 1); y.push(28, 0); }
  if (to >= 1) { input.push(1); op.push(1); y.push(0); }
  else { input.push(to - fade, to); op.push(1, 0); y.push(0, -22); }
  const opacity = useProgressRange(p, input, op);
  const ty = useProgressRange(p, input, y);
  // Text stays in the accessibility tree at every scroll position (screen readers
  // read the whole story); only a visible beat takes pointer input, and a beat
  // whose control has keyboard focus shows itself (see .beat:focus-within).
  const pointerEvents = useTransform(opacity, v => (interactive && v > 0.5 ? 'auto' : 'none'));
  return (
    <motion.div
      className={`beat ${className ?? ''}`}
      style={{ opacity, y: reduce ? 0 : ty, pointerEvents }}
      aria-label={label}
    >
      {children}
    </motion.div>
  );
};

/** Words that rise out of a mask, one after another, when scrolled into view. */
export const MaskWords: React.FC<{ text: string; className?: string; delay?: number; stagger?: number; as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' }> = ({
  text, className, delay = 0, stagger = 0.06, as = 'h2',
}) => {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  const words = text.split(' ');
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="mask-word" aria-hidden>
          <motion.span
            className="inline-block"
            initial={reduce ? false : { y: '108%' }}
            whileInView={{ y: '0%' }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.9, ease: EASE_OUT, delay: delay + i * stagger }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
};

/** Chapter kicker: index + label, with a short rule that draws in. */
export const Kicker: React.FC<{ num: string; children: React.ReactNode; className?: string }> = ({ num, children, className }) => (
  <div className={`story-kicker ${className ?? ''}`}>
    <span className="font-mono">{num}</span>
    <span className="story-kicker-rule" aria-hidden />
    <span>{children}</span>
  </div>
);

/** A thin vertical progress meter for a pinned chapter. */
export const SceneMeter: React.FC<{ p: MotionValue<number>; steps?: string[] }> = ({ p, steps }) => {
  const scaleY = useTransform(p, [0, 1], [0, 1]);
  return (
    <div className="scene-meter" aria-hidden>
      <motion.span className="scene-meter-fill" style={{ scaleY }} />
      {steps?.map((s, i) => (
        <span key={s} className="scene-meter-tick" style={{ top: `${(i / Math.max(1, steps.length - 1)) * 100}%` }} />
      ))}
    </div>
  );
};

/** Sticky full-viewport frame for a pinned chapter. */
export const Pinned: React.FC<{ id: string; heightClass: string; label: string; children: (p: MotionValue<number>) => React.ReactNode; sectionRef?: React.RefObject<HTMLElement | null> }> = ({
  id, heightClass, label, children, sectionRef,
}) => {
  const local = useRef<HTMLElement>(null);
  const ref = sectionRef ?? local;
  const p = usePinProgress(ref);
  return (
    <section ref={ref as React.RefObject<HTMLElement>} id={id} aria-label={label} className={`story-pin ${heightClass}`}>
      <div className="story-sticky">{children(p)}</div>
    </section>
  );
};

/** The chapter's plain-English "why it matters" line (from the story guide). */
export const PlainWords: React.FC<{ id: string; extra?: string; className?: string }> = ({ id, extra, className }) => {
  const ch = CHAPTER_BY_ID[id];
  if (!ch?.why) return null;
  return (
    <p className={`plain-words ${className ?? ''}`}>
      <span className="plain-words-k">In plain words</span> {ch.why}{extra ? ` ${extra}` : ''}
    </p>
  );
};
