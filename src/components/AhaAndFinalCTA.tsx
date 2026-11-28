import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Anchor, BookOpen, Layers, RefreshCw, Sliders } from 'lucide-react';
import { EASE } from './ui/kit';

interface AhaAndFinalCTAProps {
  onGoToSimulator: () => void;
  onGoToEngine: () => void;
  onRestart: () => void;
  onOpenSources: () => void;
  isPresentationMode?: boolean;
  replayTrigger?: number;
  isPaused?: boolean;
}

/** Chapter 13 — the takeaway, in one sentence. */
export const AhaAndFinalCTA: React.FC<AhaAndFinalCTAProps> = ({ onGoToSimulator, onGoToEngine, onRestart, onOpenSources }) => {
  const reduce = useReducedMotion();
  const rise = (d: number) => ({ initial: reduce ? false : { opacity: 0, y: 14 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.6, ease: EASE, delay: d } } as const);
  return (
    <section id="aha-cta" aria-labelledby="aha-title" className="story-section text-center">
      <div className="story-inner max-w-4xl">
        <motion.div {...rise(0)} className="ui-eyebrow justify-center"><Anchor className="w-3.5 h-3.5" aria-hidden /> The core thesis</motion.div>
        <motion.h2 {...rise(0.05)} id="aha-title" className="ui-title mt-3 !text-[clamp(2.1rem,1.2rem+3vw,3.6rem)]">
          The vessel does not need to delay until balance sheets permit.
        </motion.h2>
        <motion.p {...rise(0.15)} className="mt-5 font-display text-[clamp(1.3rem,1rem+1.4vw,2rem)] font-bold tracking-[-0.02em] text-accent text-balance">
          The verified savings finance the conversion.
        </motion.p>

        <motion.div {...rise(0.25)} className="mt-10 ui-card text-center !p-6 sm:!p-8">
          <p className="font-display text-[20px] sm:text-[24px] font-bold leading-tight text-fg">
            Finance the transition.<br /><span className="text-accent">From the energy it saves.</span>
          </p>
          <p className="mt-2 text-[13px] text-fg-muted">SHIPLOOP · maritime energy · finance · verified savings</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button id="btn-cta-simulator" type="button" onClick={onGoToSimulator} className="hero-cta-primary"><Sliders className="w-4 h-4" aria-hidden /> Run another simulation</button>
            <button id="btn-cta-engine" type="button" onClick={onGoToEngine} className="hero-cta-secondary"><Layers className="w-4 h-4" aria-hidden /> View the model</button>
            <button type="button" onClick={onOpenSources} className="hero-cta-secondary"><BookOpen className="w-4 h-4" aria-hidden /> Sources</button>
            <button id="btn-cta-restart" type="button" onClick={onRestart} className="hero-cta-secondary"><RefreshCw className="w-4 h-4" aria-hidden /> Restart</button>
          </div>
          <p className="mt-6 text-[12.5px] leading-relaxed text-fg-muted max-w-2xl mx-auto">
            <strong className="text-fg font-semibold">Demonstration prototype.</strong> Developed for a university innovation showcase. Financial models, equipment performance figures and policy links use simulated or illustrative values for demonstration. Real-world deployment would require independent verification, engineering approval and bilateral lending agreements.
          </p>
        </motion.div>
      </div>
    </section>
  );
};
