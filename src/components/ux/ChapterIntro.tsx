import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Compass, Lightbulb, MousePointerClick } from 'lucide-react';
import { CHAPTERS, CHAPTER_BY_ID } from '../../data/storyGuide';
import { Term } from './Term';
import { useProgressRange } from './useProgressRange';

/**
 * Animated plain-English chapter opener placed in front of every section.
 * Answers: What is this? Why does it matter? What can I do here?
 */
export const ChapterIntro: React.FC<{ id: string; total: number; index: number }> = ({ id, total, index }) => {
  const ch = CHAPTER_BY_ID[id];
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const numY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [80, -80]);
  const lineScale = useProgressRange(scrollYProgress, [0.1, 0.45], [0, 1]);
  if (!ch) return null;

  const words = ch.title.split(' ');
  const cards = [
    { icon: Compass, label: 'In one sentence', text: ch.oneLiner },
    { icon: Lightbulb, label: 'Why it matters', text: ch.why },
    { icon: MousePointerClick, label: 'What you can do here', text: ch.doThis },
  ].filter(c => c.text);

  return (
    <div
      ref={ref}
      id={`guide-${id}`}
      className="chapter-intro relative z-20 pt-20 sm:pt-28 pb-6 px-4 sm:px-8"
      style={{ ['--accent' as string]: ch.accent }}
    >
      {/* Giant parallax chapter number */}
      {/* animated wave line marking the start of a new chapter */}
      <svg aria-hidden className="wave-divider absolute top-0 left-0 w-full h-4 overflow-hidden pointer-events-none" viewBox="0 0 1200 16" preserveAspectRatio="none">
        <path
          d="M0 8 Q 37.5 2 75 8 T 150 8 T 225 8 T 300 8 T 375 8 T 450 8 T 525 8 T 600 8 T 675 8 T 750 8 T 825 8 T 900 8 T 975 8 T 1050 8 T 1125 8 T 1200 8 T 1275 8 T 1350 8 T 1425 8 T 1500 8 T 1575 8 T 1650 8 T 1725 8 T 1800 8 T 1875 8 T 1950 8 T 2025 8 T 2100 8 T 2175 8 T 2250 8 T 2325 8 T 2400 8"
          fill="none" stroke={ch.accent} strokeOpacity="0.35" strokeWidth="1.2" vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div aria-hidden className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          style={{ y: numY }}
          className="select-none absolute -top-6 right-2 sm:right-10 text-[9rem] sm:text-[15rem] font-black leading-none chapter-num"
        >
          {ch.num}
        </motion.div>
      </div>

      <div className="relative max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 mb-4"
        >
          <span className="text-[13px] font-semibold font-sans tracking-wide whitespace-nowrap" style={{ color: ch.accent }}>
            Chapter {ch.num} <span className="text-white/35 font-normal">of {String(total).padStart(2, '0')}</span>
          </span>
          <motion.span style={{ scaleX: lineScale, background: ch.accent }} className="h-px w-16 sm:w-40 origin-left opacity-60" />
          <span className="hidden sm:inline text-[12px] text-white/40 font-sans">{Math.round((index / (CHAPTERS.length - 1)) * 100)}% through the story</span>
        </motion.div>

        <h2 className="text-3xl sm:text-5xl font-bold text-white font-sans tracking-tight leading-[1.1] max-w-4xl">
          {words.map((w, i) => (
            <motion.span
              key={i}
              className="inline-block mr-[0.25em]"
              initial={{ opacity: 0, y: '0.6em', rotateX: -40 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, delay: 0.05 * i, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {w}
            </motion.span>
          ))}
        </h2>

        <div className="grid md:grid-cols-3 gap-3 sm:gap-4 mt-8">
          {cards.map((c, i) => {
            const Icon = c.icon;
            return (
              <motion.div
                key={c.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: 0.15 + i * 0.1, ease: 'easeOut' }}
                className="guide-card group rounded-2xl p-5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${ch.accent}1F` }}>
                    <Icon className="w-4 h-4" style={{ color: ch.accent }} />
                  </span>
                  <span className="text-[12px] uppercase tracking-wider text-white/50 font-sans font-semibold">{c.label}</span>
                </div>
                <p className="text-[15px] leading-relaxed text-slate-200 font-sans">{c.text}</p>
              </motion.div>
            );
          })}
        </div>

        {ch.terms.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap items-center gap-2 mt-5"
          >
            <span className="text-[12px] text-white/45 font-sans mr-1">Terms in this chapter:</span>
            {ch.terms.map(t => <Term key={t} k={t} accent={ch.accent} />)}
          </motion.div>
        )}
      </div>
    </div>
  );
};
