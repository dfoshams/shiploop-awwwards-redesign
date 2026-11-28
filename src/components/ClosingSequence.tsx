import React, { useRef } from 'react';
import { MotionValue, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowUp, BookOpen, Gauge, IndianRupee, Leaf, Sliders } from 'lucide-react';
import { RealisticShip } from './ux/RealisticShip';
import { useProgressRange } from './ux/useProgressRange';

/**
 * Closing chapter — "A better tomorrow starts at sea".
 * A scroll-driven story in four scenes: the problem → SHIPLOOP → a better
 * future (three outcomes) → the brand moment. Purely conceptual: it shows no
 * savings or emissions figures. Reduced-motion visitors get a static version.
 */

const PROBLEMS = ['Fuel consumption', 'Rising operating costs', 'Emissions', 'Energy lost to inefficiency'];
const TRANSFORMS = [
  'Data becomes insight',
  'Retrofit opportunities become visible',
  'Financial barriers become more manageable',
  'Fuel savings become measurable',
  'Better operational decisions become possible',
];
const OUTCOMES = [
  { key: 'money', title: 'Save money', body: 'Lower fuel spend and a retrofit that pays its way.', Icon: IndianRupee },
  { key: 'planet', title: 'Protect the environment', body: 'Less fuel burned means lower emissions — reduced, not eliminated.', Icon: Leaf },
  { key: 'efficiency', title: 'Improve efficiency', body: 'Better vessel performance, informed decisions, smarter use of resources.', Icon: Gauge },
];
const SCENES = ['The problem', 'SHIPLOOP', 'A better course', 'Tomorrow'];

type Actions = { onRestart: () => void; onGoToSimulator: () => void; onOpenSources: () => void };

export const ClosingSequence: React.FC<Actions> = props => {
  const reduce = useReducedMotion();
  return reduce ? <ClosingStatic {...props} /> : <ClosingScroll {...props} />;
};

/* ── Scroll-driven version ─────────────────────────────────────────────── */
const ClosingScroll: React.FC<Actions> = ({ onRestart, onGoToSimulator, onOpenSources }) => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  // atmosphere: murky → clear
  const skyTop = useProgressRange(p, [0.4, 0.66], ['#05080f', '#06101f']);
  const skyBottom = useProgressRange(p, [0.4, 0.66], ['#1a1c22', '#0d2238']);
  const seaTone = useProgressRange(p, [0.4, 0.66], ['#0b0f17', '#071b2e']);
  const haze = useProgressRange(p, [0, 0.22, 0.5, 0.62], [0.55, 0.65, 0.4, 0]);
  const shipX = useProgressRange(p, [0, 1], ['-9%', '9%']);
  const oldShip = useProgressRange(p, [0.5, 0.58], [1, 0]);
  const newShip = useProgressRange(p, [0.5, 0.58], [0, 1]);

  // scene copy
  const s1 = useProgressRange(p, [0.02, 0.07, 0.2, 0.25], [0, 1, 1, 0]);
  const s2 = useProgressRange(p, [0.27, 0.32, 0.46, 0.51], [0, 1, 1, 0]);
  const s3 = useProgressRange(p, [0.53, 0.58, 0.72, 0.77], [0, 1, 1, 0]);
  const s4 = useProgressRange(p, [0.8, 0.86, 1], [0, 1, 1]);
  const hubO = useProgressRange(p, [0.27, 0.33, 0.46, 0.52], [0, 1, 1, 0]);
  const shipO = useProgressRange(p, [0.8, 0.88], [1, 0.05]);
  const shipY = useProgressRange(p, [0.8, 0.9], [0, 60]);
  const skyBg = useTransform([skyTop, skyBottom] as MotionValue<string>[], ([a, b]: string[]) => `linear-gradient(180deg, ${a} 0%, ${b} 62%)`);

  return (
    <section ref={ref} id="closing" aria-label="A better tomorrow starts at sea" className="relative h-[460vh] border-t border-line">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div className="absolute inset-0" style={{ background: skyBg }} />
        {/* sea */}
        <motion.div className="absolute inset-x-0 bottom-0 h-[28%] sm:h-[38%]" style={{ background: seaTone }} />
        <div className="absolute inset-x-0 bottom-[28%] sm:bottom-[38%] h-px bg-[rgb(148_163_184/0.25)]" />
        <Waves />
        <motion.div className="absolute inset-0 pointer-events-none bg-[rgb(30_28_24)] mix-blend-multiply" style={{ opacity: haze }} aria-hidden />

        {/* vessel */}
        <motion.div className="absolute left-1/2 bottom-[calc(26%-min(6.95vw,64px))] sm:bottom-[calc(36%-min(6.95vw,64px))] w-[min(78vw,720px)] -translate-x-1/2" style={{ x: shipX, y: shipY, opacity: shipO }} aria-hidden>
          <div className="relative w-full" style={{ aspectRatio: '1010 / 330' }}>
            <motion.div className="absolute inset-0" style={{ opacity: oldShip }}>
              <RealisticShip className="w-full h-auto" rotors={false} smoke={0.6} accent="#64748b" />
            </motion.div>
            <motion.div className="absolute inset-0" style={{ opacity: newShip }}>
              <RealisticShip className="w-full h-auto" rotors smoke={0.08} />
            </motion.div>
          </div>
        </motion.div>

        {/* SHIPLOOP hub */}
        <motion.div className="absolute left-1/2 top-[max(8%,68px)] -translate-x-1/2 flex flex-col items-center" style={{ opacity: hubO }}>
          <BrandMark size={54} />
          <div className="mt-2 font-display text-[15px] font-extrabold tracking-[0.16em] text-fg">SHIP<span className="text-accent">LOOP</span></div>
        </motion.div>

        {/* Scene 1 — the problem */}
        <motion.div className="closing-copy" style={{ opacity: s1 }}>
          <p className="ui-label text-warning">Today</p>
          <h2 className="closing-title">Every voyage burns fuel — and money.</h2>
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-3xl mx-auto">
            {PROBLEMS.map((t, i) => <ProblemChip key={t} label={t} index={i} progress={p} />)}
          </div>
        </motion.div>

        {/* Scene 2 — SHIPLOOP */}
        <motion.div className="closing-copy top-[max(22%,170px)]" style={{ opacity: s2 }}>
          <h2 className="closing-title">SHIPLOOP connects the data, the retrofit and the money.</h2>
          <ul className="mt-5 grid gap-1.5 sm:grid-cols-2 max-w-3xl mx-auto text-left">
            {TRANSFORMS.map((t, i) => <TransformRow key={t} label={t} index={i} progress={p} />)}
          </ul>
        </motion.div>
        <DataLines progress={p} />

        {/* Scene 3 — outcomes */}
        <motion.div className="closing-copy" style={{ opacity: s3 }}>
          <p className="ui-label text-accent">A better course</p>
          <h2 className="closing-title">The same ship, moving forward on a cleaner ocean.</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-3 max-w-4xl mx-auto">
            {OUTCOMES.map((o, i) => <OutcomeCard key={o.key} {...o} index={i} progress={p} />)}
          </div>
        </motion.div>

        {/* Scene 4 — brand moment */}
        <motion.div className="closing-copy top-[max(20%,110px)]" style={{ opacity: s4 }}>
          <div className="flex justify-center mb-5"><BrandMark size={44} /></div>
          <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap">
            {OUTCOMES.map(o => (
              <span key={o.key} className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-line-strong bg-ink-900/70 text-[12.5px] text-fg">
                <o.Icon className="w-3.5 h-3.5 text-accent" aria-hidden /> {o.title}
              </span>
            ))}
          </div>
          <h2 className="closing-final mt-6">Better economics. Smarter shipping. A cleaner tomorrow.</h2>
          <p className="mt-4 text-[16px] sm:text-[18px] text-fg-muted">SHIPLOOP connects maritime efficiency with financial opportunity.</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <button type="button" onClick={onGoToSimulator} className="hero-cta-primary"><Sliders className="w-4 h-4" aria-hidden /> Run the calculator</button>
            <button type="button" onClick={onOpenSources} className="hero-cta-secondary"><BookOpen className="w-4 h-4" aria-hidden /> Sources &amp; evidence</button>
            <button type="button" onClick={onRestart} className="hero-cta-secondary"><ArrowUp className="w-4 h-4" aria-hidden /> Back to the start</button>
          </div>
          <p className="mt-5 text-[12px] text-fg-subtle">Conceptual animation — it shows no savings or emissions figures.</p>
        </motion.div>

        <SceneDots progress={p} />
      </div>
    </section>
  );
};

const Waves: React.FC = () => (
  <div className="absolute inset-x-0 bottom-0 h-[28%] sm:h-[38%] overflow-hidden" aria-hidden>
    {[0, 1, 2, 3, 4].map(i => (
      <svg key={i} className={`absolute left-0 w-[200%] ${i % 2 ? 'sea-front-2' : 'sea-front'}`} style={{ bottom: `${8 + i * 17}%`, height: 14 + i * 4, opacity: 0.16 + i * 0.05 }} viewBox="0 0 2000 40" preserveAspectRatio="none">
        <path d="M0,20 Q125,6 250,20 T500,20 T750,20 T1000,20 T1250,20 T1500,20 T1750,20 T2000,20" fill="none" stroke="#9ec9ec" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
      </svg>
    ))}
  </div>
);

const ProblemChip: React.FC<{ label: string; index: number; progress: MotionValue<number> }> = ({ label, index, progress }) => {
  const o = useProgressRange(progress, [0.05 + index * 0.025, 0.09 + index * 0.025], [0, 1]);
  const bar = useProgressRange(progress, [0.06 + index * 0.025, 0.22], ['22%', '92%']);
  return (
    <motion.div className="rounded-lg border border-[rgb(245_181_68/0.3)] bg-ink-900/70 px-3 py-2.5 text-left" style={{ opacity: o }}>
      <div className="text-[12.5px] font-medium text-fg">{label}</div>
      <div className="mt-2 h-1 rounded-full bg-white/10 overflow-hidden"><motion.div className="h-full rounded-full bg-warning" style={{ width: bar }} /></div>
    </motion.div>
  );
};

const TransformRow: React.FC<{ label: string; index: number; progress: MotionValue<number> }> = ({ label, index, progress }) => {
  const o = useProgressRange(progress, [0.3 + index * 0.025, 0.34 + index * 0.025], [0.25, 1]);
  const x = useProgressRange(progress, [0.3 + index * 0.025, 0.34 + index * 0.025], [-8, 0]);
  return (
    <motion.li className="flex items-center gap-3 rounded-lg border border-line bg-ink-900/70 px-3.5 py-1.5 sm:py-2 text-[13.5px] sm:text-[14px] text-fg" style={{ opacity: o, x }}>
      <span className="inline-flex w-5 h-5 items-center justify-center rounded-full border border-accent text-[10.5px] font-mono text-accent" aria-hidden>{index + 1}</span>
      {label}
    </motion.li>
  );
};

const OutcomeCard: React.FC<{ title: string; body: string; Icon: React.ElementType; index: number; progress: MotionValue<number> }> = ({ title, body, Icon, index, progress }) => {
  const o = useProgressRange(progress, [0.57 + index * 0.03, 0.62 + index * 0.03], [0, 1]);
  const y = useProgressRange(progress, [0.57 + index * 0.03, 0.62 + index * 0.03], [16, 0]);
  return (
    <motion.div className="flex items-center gap-3 sm:block rounded-xl border border-[rgb(34_211_238/0.35)] bg-ink-900/80 p-3 sm:p-4 text-left" style={{ opacity: o, y }}>
      <span className="inline-flex w-9 h-9 shrink-0 items-center justify-center rounded-lg bg-[rgb(34_211_238/0.1)] text-accent"><Icon className="w-4.5 h-4.5" aria-hidden /></span>
      <div className="sm:mt-3 font-display text-[16px] font-bold text-fg">{title}</div>
      <p className="mt-1 hidden sm:block text-[13.5px] leading-relaxed text-fg-muted">{body}</p>
    </motion.div>
  );
};

/** Dashed data paths flowing from the vessel up to the SHIPLOOP hub in scene 2. */
const DataLines: React.FC<{ progress: MotionValue<number> }> = ({ progress }) => {
  const o = useProgressRange(progress, [0.29, 0.34, 0.46, 0.5], [0, 1, 1, 0]);
  return (
    <motion.svg className="absolute inset-0 hidden sm:block w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ opacity: o }} aria-hidden>
      {[34, 44, 56, 66].map((x, i) => (
        <path key={x} d={`M${x},60 C${x},42 50,34 50,19`} className="flow-line is-live" style={{ ['--flow-color' as string]: i % 2 ? '#34d399' : '#22d3ee' }} />
      ))}
    </motion.svg>
  );
};

const SceneDots: React.FC<{ progress: MotionValue<number> }> = ({ progress }) => (
  <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-4" aria-hidden>
    {SCENES.map((s, i) => <SceneDot key={s} label={s} index={i} progress={progress} />)}
  </div>
);
const SceneDot: React.FC<{ label: string; index: number; progress: MotionValue<number> }> = ({ label, index, progress }) => {
  const start = [0, 0.26, 0.52, 0.79][index];
  const end = [0.26, 0.52, 0.79, 1.01][index];
  const o = useTransform(progress, v => (v >= start && v < end ? 1 : 0.35));
  return (
    <motion.span className="flex items-center gap-1.5 text-[11.5px] text-fg" style={{ opacity: o }}>
      <span className="w-1.5 h-1.5 rounded-full bg-accent" /> <span className="hidden sm:inline">{label}</span>
    </motion.span>
  );
};

const BrandMark: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <svg viewBox="0 0 28 28" width={size} height={size} aria-hidden>
    <rect x="7" y="7" width="14" height="14" rx="1.5" transform="rotate(45 14 14)" fill="none" stroke="#22d3ee" strokeWidth="1.5" />
    <rect x="11" y="11" width="6" height="6" rx="1" fill="#22d3ee" />
  </svg>
);

/* ── Static version (reduced motion) ───────────────────────────────────── */
const ClosingStatic: React.FC<Actions> = ({ onRestart, onGoToSimulator, onOpenSources }) => (
  <section id="closing" aria-label="A better tomorrow starts at sea" className="story-section">
    <div className="story-inner text-center">
      <div className="flex justify-center"><BrandMark size={48} /></div>
      <p className="ui-label mt-4">A better tomorrow starts at sea</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3 text-left max-w-5xl mx-auto">
        <div className="ui-card"><div className="ui-label text-warning">Today</div><p className="mt-2 text-[14px] text-fg">{PROBLEMS.join(' · ')}</p></div>
        <div className="ui-card"><div className="ui-label text-accent">With SHIPLOOP</div><ul className="mt-2 ui-bullets">{TRANSFORMS.map(t => <li key={t}>{t}</li>)}</ul></div>
        <div className="ui-card"><div className="ui-label text-positive">Outcomes</div><ul className="mt-2 ui-bullets">{OUTCOMES.map(o => <li key={o.key}><strong className="text-fg">{o.title}.</strong> {o.body}</li>)}</ul></div>
      </div>
      <h2 className="closing-final mt-10">Better economics. Smarter shipping. A cleaner tomorrow.</h2>
      <p className="mt-4 text-[17px] text-fg-muted">SHIPLOOP connects maritime efficiency with financial opportunity.</p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
        <button type="button" onClick={onGoToSimulator} className="hero-cta-primary"><Sliders className="w-4 h-4" aria-hidden /> Run the calculator</button>
        <button type="button" onClick={onOpenSources} className="hero-cta-secondary"><BookOpen className="w-4 h-4" aria-hidden /> Sources &amp; evidence</button>
        <button type="button" onClick={onRestart} className="hero-cta-secondary"><ArrowUp className="w-4 h-4" aria-hidden /> Back to the start</button>
      </div>
    </div>
  </section>
);

export default ClosingSequence;
