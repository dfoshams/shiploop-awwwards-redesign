import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, Play } from 'lucide-react';
import { HeroScene } from './HeroScene';
import { HeroCallout, HeroShip } from './HeroShip';
import { AnimatedNumber } from './AnimatedNumber';
import { DEMO_DATA } from '../../data/demoData';
import { DEFAULT_ANALYSIS, SCENARIO_LABEL, analyseProject } from '../../logic/projectAnalysis';
import { cr, int } from '../calculator/format';

/* Every figure on this screen comes from the model's base case (the same inputs
   the calculator opens with), so the hero never shows a number the site can't back up. */
const BASE = DEMO_DATA.defaultSimulationParams;
const PRESET = DEMO_DATA.vesselPresets.find(p => p.id === 'panamax-bulk');
const base = analyseProject(BASE, DEFAULT_ANALYSIS);
const perDay = (t: number) => (t / BASE.operatingDays).toFixed(1);

const CALLOUTS: HeroCallout[] = [
  { x: 109, y: 6, to: -168, align: 'left', label: 'Fuel per sailing day', value: `${perDay(BASE.annualFuelConsumption)} → ${perDay(base.run.postRetrofitFuelTonnes)} t` },
  { x: 477, y: -28, to: -104, align: 'left', label: 'Retrofit', value: `4 Flettner rotor sails · ${cr(BASE.retrofitCostINR, 0)}` },
  { x: 902, y: 150, to: -14, align: 'right', label: 'CO₂ avoided', value: `${int(base.run.co2AvoidedTonnes)} t / yr` },
];

const STRIP = [
  { label: 'Fuel cost saved per year', value: base.run.grossSavingsCr, format: (v: number) => cr(v) },
  { label: 'Retrofit investment', value: BASE.retrofitCostINR, format: (v: number) => cr(v, 0) },
  { label: 'Simple payback', value: base.paybackYears ?? 0, format: (v: number) => `${v.toFixed(1)} yrs` },
];

const EASE = [0.16, 1, 0.3, 1] as const;
const WATERLINE_FROM_BOTTOM = 90 / 1010;   // RealisticShip: waterline is 90 units above the box bottom, box is 1010 wide

/**
 * Opening screen. Sequence: navy field → chart grid and horizon draw in → the
 * vessel sails in → technical callouts → brand → headline → supporting copy and
 * actions. Reduced-motion visitors get the finished frame straight away.
 */
export const HeroGate: React.FC<{
  onStartFilm: () => void;
  onExplore: () => void;
  onGoToSimulator: () => void;
}> = ({ onStartFilm, onExplore, onGoToSimulator }) => {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const shipRef = useRef<HTMLDivElement>(null);
  // Callouts need room beside the copy: from 1280 px wide
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1280px)').matches);
  const [geo, setGeo] = useState({ horizon: 0.72, vanishX: 0.74 });

  // Keep the horizon just above the ship's waterline at every size
  useLayoutEffect(() => {
    const mq = window.matchMedia('(min-width: 1280px)');
    const measure = () => {
      setWide(mq.matches);
      const s = sectionRef.current, ship = shipRef.current;
      if (!s || !ship) return;
      const sr = s.getBoundingClientRect(), r = ship.getBoundingClientRect();
      if (!sr.height || !r.width) return;
      const waterline = r.bottom - r.width * WATERLINE_FROM_BOTTOM - sr.top;
      // the horizon passes behind the hull, a little above the waterline (the ship is in the foreground)
      const horizon = Math.min(0.92, Math.max(0.4, (waterline - r.width * 0.06) / sr.height));
      const vanishX = (r.left + r.width * 0.55 - sr.left) / sr.width;
      setGeo(g => (Math.abs(g.horizon - horizon) < 0.002 && Math.abs(g.vanishX - vanishX) < 0.002 ? g : { horizon, vanishX }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (sectionRef.current) ro.observe(sectionRef.current);
    if (shipRef.current) ro.observe(shipRef.current);
    mq.addEventListener('change', measure);
    return () => { ro.disconnect(); mq.removeEventListener('change', measure); };
  }, []);

  // Gentle parallax as the hero scrolls away
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -56]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.75], [1, reduce ? 1 : 0]);
  const shipY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 48]);

  const rise = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.7, ease: EASE },
  } as const);

  return (
    <section
      ref={sectionRef}
      id="shiploop-gate-screen"
      aria-labelledby="hero-title"
      className="relative min-h-[100svh] w-full md:-ml-12 md:w-[calc(100%+3rem)] overflow-hidden bg-ink-950 text-fg flex flex-col"
    >
      <HeroScene horizon={geo.horizon} vanishX={geo.vanishX} progress={scrollYProgress} />

      {/* md:pl-12 keeps the copy clear of the chapter rail; only the backdrop runs full-bleed */}
      <div className="relative z-10 flex-1 flex flex-col md:pl-12">
      <div className="relative flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-24 sm:pt-28 lg:pt-[max(6.5rem,calc(38.5svh_-_15.75rem))] pb-20 lg:pb-24 flex flex-col">
        <motion.div style={{ y: textY, opacity: textOpacity }} className="max-w-[600px] lg:max-w-[470px] xl:max-w-[590px]">
          {/* Brand */}
          {/* Brand lockup (phones already show the brand in the header) */}
          <div className="hidden sm:flex items-center gap-3 mb-10">
            <span className="sr-only">SHIPLOOP</span>
            <svg viewBox="0 0 28 28" className="w-7 h-7 shrink-0" aria-hidden>
              <motion.rect
                x="7" y="7" width="14" height="14" rx="1.5" transform="rotate(45 14 14)"
                fill="none" stroke="#22d3ee" strokeWidth="1.5"
                initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.05 }}
              />
              <motion.rect
                x="11" y="11" width="6" height="6" rx="1" fill="#22d3ee"
                style={{ transformOrigin: '14px 14px' }}
                initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }}
                transition={{ duration: 0.5, ease: EASE, delay: 0.45 }}
              />
            </svg>
            <span className="hero-wordmark" aria-hidden>
              {'SHIPLOOP'.split('').map((ch, i) => (
                <motion.span
                  key={i}
                  className={i >= 4 ? 'text-accent' : undefined}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 + i * 0.03, duration: 0.5, ease: EASE }}
                >
                  {ch}
                </motion.span>
              ))}
            </span>
            <motion.span {...rise(0.3)} className="hidden sm:inline-block h-4 w-px bg-line-strong" aria-hidden />
            <motion.span {...rise(0.32)} className="hidden sm:inline text-[12.5px] text-fg-muted">Maritime energy × finance × verified savings</motion.span>
          </div>

          {/* Headline */}
          <h1 id="hero-title" className="hero-title">
            {['Turn Fuel Savings', 'Into Financing.'].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                <motion.span
                  className="block"
                  initial={reduce ? false : { y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.18 + i * 0.09, duration: 0.8, ease: EASE }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p {...rise(0.36)} className="mt-6 text-[17px] sm:text-[19px] leading-relaxed text-fg-muted max-w-[34rem]">
            Evaluate maritime retrofit opportunities through transparent performance modelling and financial analysis.
          </motion.p>
          <motion.p {...rise(0.44)} className="mt-3 text-[15px] leading-relaxed text-fg">
            <span className="text-accent font-semibold">In plain words:</span> a ship’s green upgrade, paid for by the fuel it saves.
          </motion.p>

          {/* Actions */}
          <motion.div {...rise(0.54)} className="mt-8 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3">
            <button type="button" onClick={onGoToSimulator} className="hero-cta-primary group">
              Open the retrofit calculator
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </button>
            <button type="button" id="btn-enter-the-voyage" onClick={onStartFilm} className="hero-cta-secondary">
              <Play className="w-4 h-4" aria-hidden /> Watch the 1-minute film
            </button>
          </motion.div>
          <motion.p {...rise(0.6)} className="mt-3 text-[12.5px] text-fg-subtle">
            Animated film · sound off by default ·{' '}
            <button type="button" onClick={onExplore} className="text-fg-muted underline underline-offset-4 decoration-line-strong hover:text-fg hover:decoration-fg-muted transition-colors">
              Read how it works <ArrowDown className="inline w-3 h-3 -mt-0.5" aria-hidden />
            </button>
          </motion.p>

          {/* Base-case figures */}
          <motion.div {...rise(0.68)} className="mt-10">
            <dl className="hero-strip">
              {STRIP.map(s => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd><AnimatedNumber value={s.value} format={s.format} /></dd>
                </div>
              ))}
            </dl>
            <p className="mt-2.5 text-[11.5px] text-fg-subtle">
              Base case: {PRESET ? `${PRESET.name}, ${int(PRESET.dwt)} DWT` : 'Panamax bulk carrier'} · {SCENARIO_LABEL[BASE.scenario]} scenario · modelled, not measured
            </p>
          </motion.div>
        </motion.div>

        {/* The vessel — beside the copy on large screens, below it on smaller ones */}
        <motion.div
          ref={shipRef}
          style={{ y: shipY }}
          className="relative mt-12 w-full max-w-[560px] mx-auto lg:mx-0 lg:mt-0 lg:max-w-none lg:absolute lg:right-[3%] lg:w-[min(40vw,620px)] lg:bottom-[calc(19%-min(3.6vw,56px))] xl:w-[min(46vw,700px)] xl:bottom-[calc(19%-min(4.1vw,62px))]"
        >
          <motion.div
            initial={reduce ? false : { opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.6, ease: EASE, delay: 0.2 }}
          >
            <HeroShip callouts={wide ? CALLOUTS : []} delay={1.25} />
          </motion.div>
        </motion.div>
      </div>
      </div>

      <div id="gate-prototype-badge" className="absolute bottom-5 left-0 right-0 z-10 text-center text-[11.5px] text-fg-subtle">
        Interactive prototype · figures are modelled and illustrative
      </div>
    </section>
  );
};
