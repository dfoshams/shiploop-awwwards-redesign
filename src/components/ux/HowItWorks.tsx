import React, { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { Banknote, Wrench, Fuel, ShieldCheck, RefreshCcw, TrendingUp, ArrowDown } from 'lucide-react';
import { DEMO_DATA } from '../../data/demoData';
import { calculateSimulation } from '../../logic/financialModel';
import { Term } from './Term';

const sim = calculateSimulation(DEMO_DATA.defaultSimulationParams);
const p = DEMO_DATA.defaultSimulationParams;
const fmt = (n: number, d = 2) => n.toLocaleString('en-IN', { maximumFractionDigits: d, minimumFractionDigits: d });

const STEPS = [
  {
    key: 'finance', actor: 'Bank / green fund', icon: Banknote, color: '#38BDF8',
    title: 'A lender pays for the upgrade',
    body: `A bank or green fund pays the full ₹${fmt(sim.financedAmountINR, 0)} Crore upgrade cost straight to the shipyard. The shipowner puts in nothing upfront.`,
    stat: `₹${fmt(sim.financedAmountINR, 0)} Cr`, statLabel: 'paid upfront by the lender', owner: '₹0 from the owner',
  },
  {
    key: 'retrofit', actor: 'Shipyard', icon: Wrench, color: '#A78BFA',
    title: 'The ship gets fitted with wind sails',
    body: 'During its routine maintenance stop, the shipyard installs four rotor sails — tall spinning cylinders that use the wind to push the ship.',
    stat: '4 rotor sails', statLabel: 'installed during drydock', owner: 'Proven technology (TRL-9)',
  },
  {
    key: 'save', actor: 'Ship at sea', icon: Fuel, color: '#FFB347',
    title: 'The ship burns less fuel',
    body: `Back at sea, the engine works less hard. The ship uses ${p.efficiencyImprovementPercent}% less fuel — ${fmt(sim.annualFuelSavedTonnes, 0)} tonnes a year it no longer has to buy.`,
    stat: `${fmt(sim.annualFuelSavedTonnes, 0)} t`, statLabel: 'of fuel not burned every year', owner: `${fmt(sim.emissionsAvoidedCO2eTonnes, 0)} t CO₂ avoided / yr`,
  },
  {
    key: 'verify', actor: 'Sensors + inspector', icon: ShieldCheck, color: '#22D3EE',
    title: 'Sensors prove the saving is real',
    body: `Meters on board record every litre of fuel. An independent inspector (e.g. DNV, Bureau Veritas) compares this against what the ship would have burned, and certifies the saving.`,
    stat: `₹${fmt(sim.grossAnnualSavingsINR)} Cr`, statLabel: 'verified savings per year', owner: `at ₹${p.fuelPricePerTonneINR.toLocaleString('en-IN')} per tonne`,
  },
  {
    key: 'repay', actor: 'Automatic repayment', icon: RefreshCcw, color: '#10B981',
    title: 'The saved money repays the loan',
    body: `Each year, verified savings automatically repay ₹${fmt(sim.annualRepaymentINR)} Crore to the lender. After ${sim.baseTenureYears} years the loan is 100% repaid.`,
    stat: `${sim.baseTenureYears} years`, statLabel: 'to repay the loan in full', owner: `Coverage ${sim.debtServiceCoverageRatio.toFixed(2)}× (savings ÷ repayment)`,
  },
  {
    key: 'retain', actor: 'Shipowner', icon: TrendingUp, color: '#00F2FF',
    title: 'The owner keeps the savings — forever',
    body: `Once the loan is paid off, every rupee saved belongs to the owner: ₹${fmt(sim.postDebtAnnualOwnerINR)} Crore a year. The ship is cleaner, cheaper to run, and never cost the owner cash upfront.`,
    stat: `₹${fmt(sim.tenYearCumulativeNetOwnerBenefitINR)} Cr`, statLabel: 'owner benefit over 10 years', owner: `CII rating ${sim.ciiRatingImprovement.before} → ${sim.ciiRatingImprovement.after}`,
  },
];

const N = STEPS.length;
const CX = 250, CY = 250, R = 190;
const nodePos = (i: number) => {
  const a = (-90 + (360 / N) * i) * (Math.PI / 180);
  return { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a) };
};

export const HowItWorks: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollYProgress, 'change', v => {
    const i = Math.min(N - 1, Math.max(0, Math.floor(v * N * 0.999)));
    setActive(prev => (prev === i ? prev : i));
  });

  // Coin travelling around the loop
  const angle = useTransform(progress, v => (-90 + 360 * Math.min(v, 0.999) * ((N - 0.001) / N) + 0) * (Math.PI / 180));
  const coinX = useTransform(angle, a => CX + R * Math.cos(a));
  const coinY = useTransform(angle, a => CY + R * Math.sin(a));
  const ringLen = useTransform(progress, [0, 1], [0.02, 1]);
  const bar = useTransform(progress, [0, 1], ['0%', '100%']);

  const jumpTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + travel * ((i + 0.5) / N), behavior: 'smooth' });
  };

  const step = STEPS[active];

  return (
    <section id="how-it-works" ref={ref} className="relative" style={{ height: `${N * 75 + 50}vh` }} aria-label="How SHIPLOOP works in six steps">
      <div className="sticky top-0 h-[100svh] flex flex-col overflow-hidden">
        {/* Ambient glow tinted by the active step */}
        <motion.div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          animate={{ background: `radial-gradient(60% 60% at 70% 50%, ${step.color}22 0%, transparent 70%)` }}
          transition={{ duration: 0.8 }}
        />

        <div className="relative flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 pt-16 sm:pt-24 pb-2 sm:pb-6 grid lg:grid-cols-[1fr_1.05fr] gap-4 lg:gap-12 items-center">
          {/* ── Left: narrative ── */}
          <div className="order-2 lg:order-1">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[13px] font-semibold text-[#00F2FF] font-sans">The idea in 60 seconds</span>
              <span className="text-[13px] text-white/40 font-sans">· step {active + 1} of {N}<span className="hidden sm:inline"> · example: Panamax bulk carrier</span></span>
            </div>

              <motion.div
                key={step.key}
                initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full mb-2 sm:mb-4 text-[13px] font-sans font-medium" style={{ background: `${step.color}1A`, color: step.color }}>
                  <step.icon className="w-4 h-4" /> {step.actor}
                </div>
                <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold font-sans text-white tracking-tight leading-[1.1]">{step.title}</h2>
                <p className="mt-2 sm:mt-4 text-[15px] sm:text-lg text-slate-300 font-sans leading-relaxed max-w-xl">{step.body}</p>
                <div className="mt-3 sm:mt-5 flex flex-wrap items-end gap-x-6 gap-y-2">
                  <div>
                    <div className="text-3xl sm:text-5xl font-bold font-mono tabular-nums" style={{ color: step.color }}>{step.stat}</div>
                    <div className="text-[13px] text-white/55 font-sans mt-1">{step.statLabel}</div>
                  </div>
                  <div className="text-[13px] text-white/70 font-sans px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.03]">{step.owner}</div>
                </div>
              </motion.div>

            {/* Step pills */}
            <div className="mt-6 sm:mt-8 hidden sm:flex flex-wrap gap-1.5">
              {STEPS.map((s, i) => (
                <button
                  key={s.key}
                  onClick={() => jumpTo(i)}
                  className={`relative px-3 py-1.5 rounded-full text-[12px] font-sans border transition-colors ${
                    i === active ? 'text-black border-transparent' : i < active ? 'text-white/80 border-white/20' : 'text-white/40 border-white/10'
                  }`}
                >
                  {i === active && (
                    <motion.span layoutId="hiw-pill" className="absolute inset-0 rounded-full" style={{ background: s.color }} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                  )}
                  <span className="relative">{i + 1}. {s.key[0].toUpperCase() + s.key.slice(1)}</span>
                </button>
              ))}
            </div>

            <div className="mt-4 hidden sm:flex flex-wrap items-center gap-2 text-[12px] text-white/45 font-sans">
              Key ideas: <Term k="retrofit" /> <Term k="verification" /> <Term k="pay-as-you-save" />
            </div>
          </div>

          {/* ── Right: animated loop diagram ── */}
          <div className="order-1 lg:order-2 w-full max-w-[min(520px,36svh)] sm:max-w-[min(520px,46svh)] lg:max-w-[560px] mx-auto">
            <svg viewBox="0 0 500 500" className="w-full h-auto overflow-visible" role="img" aria-label={`Loop diagram, current step: ${step.title}`}>
              <defs>
                <radialGradient id="hiw-core" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={step.color} stopOpacity="0.25" />
                  <stop offset="100%" stopColor={step.color} stopOpacity="0" />
                </radialGradient>
                <filter id="hiw-glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="6" result="b" />
                  <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
                <linearGradient id="hiw-ring" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="50%" stopColor="#22D3EE" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>

              {/* base ring + dashed flow */}
              <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
              <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" strokeDasharray="2 10" className={reduce ? '' : 'hiw-spin'} style={{ transformOrigin: '250px 250px' }} />
              {/* progress ring */}
              <motion.circle
                cx={CX} cy={CY} r={R} fill="none" stroke="url(#hiw-ring)" strokeWidth="3" strokeLinecap="round"
                transform={`rotate(-90 ${CX} ${CY})`}
                style={{ pathLength: ringLen }}
                filter="url(#hiw-glow)"
              />

              <circle cx={CX} cy={CY} r="150" fill="url(#hiw-core)" />

              {/* Centre: ship with spinning rotor sails */}
              <g transform="translate(250 262)">
                <g className={reduce ? '' : 'hiw-bob'}>
                  {/* rotors */}
                  {[-54, -18, 18, 54].map((x, i) => (
                    <g key={i} transform={`translate(${x} -46)`}>
                      <rect x="-7" y="-34" width="14" height="40" rx="3" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
                      <rect x="-7" y="-34" width="14" height="40" rx="3" fill="none"
                        stroke={active >= 1 ? '#A78BFA' : 'transparent'} strokeWidth="1.5"
                        strokeDasharray="6 6" className={active >= 1 && !reduce ? 'hiw-rotor' : ''} />
                      <rect x="-9" y="-37" width="18" height="4" rx="1" fill="rgba(255,255,255,0.6)" />
                    </g>
                  ))}
                  {/* hull */}
                  <path d="M-100 -10 L100 -10 L82 22 L-86 22 Z" fill="#0B1224" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
                  <path d="M-100 -10 L100 -10 L96 -2 L-98 -2 Z" fill={step.color} opacity="0.85" />
                  <rect x="62" y="-34" width="26" height="24" rx="2" fill="#0B1224" stroke="rgba(255,255,255,0.5)" />
                  {/* exhaust — shrinks once the ship saves fuel */}
                  <motion.g animate={{ opacity: active >= 2 ? 0.25 : 0.7, scale: active >= 2 ? 0.6 : 1 }} style={{ originX: '80px', originY: '-40px' }}>
                    {[0, 1, 2].map(i => (
                      <circle key={i} cx={78 + i * 6} cy={-44 - i * 10} r={5 + i * 3} fill="rgba(148,163,184,0.5)" className={reduce ? '' : 'hiw-smoke'} style={{ animationDelay: `${i * 0.6}s` }} />
                    ))}
                  </motion.g>
                </g>
                {/* waves */}
                <path d="M-130 30 Q-110 22 -90 30 T-50 30 T-10 30 T30 30 T70 30 T110 30 T150 30" fill="none" stroke="rgba(0,242,255,0.35)" strokeWidth="1.5" className={reduce ? '' : 'hiw-wave'} />
                <path d="M-150 42 Q-130 34 -110 42 T-70 42 T-30 42 T10 42 T50 42 T90 42 T130 42" fill="none" stroke="rgba(0,242,255,0.18)" strokeWidth="1.5" className={reduce ? '' : 'hiw-wave2'} />
              </g>

              {/* nodes */}
              {STEPS.map((s, i) => {
                const { x, y } = nodePos(i);
                const isActive = i === active;
                const done = i < active;
                const Icon = s.icon;
                const labelBelow = y > CY + 10;
                const labelX = x < CX - 20 ? 'end' : x > CX + 20 ? 'start' : 'middle';
                const lx = labelX === 'end' ? x - 34 : labelX === 'start' ? x + 34 : x;
                const ly = labelX === 'middle' ? (labelBelow ? y + 50 : y - 40) : y + 4;
                return (
                  <g key={s.key} onClick={() => jumpTo(i)} style={{ cursor: 'pointer' }}>
                    {isActive && !reduce && (
                      <circle cx={x} cy={y} r="26" fill="none" stroke={s.color} strokeWidth="2" className="hiw-ping" style={{ transformOrigin: `${x}px ${y}px` }} />
                    )}
                    <motion.circle
                      cx={x} cy={y}
                      animate={{ r: isActive ? 28 : 22 }}
                      fill={isActive ? s.color : done ? `${s.color}33` : '#0B1224'}
                      stroke={isActive || done ? s.color : 'rgba(255,255,255,0.25)'}
                      strokeWidth="2"
                      filter={isActive ? 'url(#hiw-glow)' : undefined}
                    />
                    <foreignObject x={x - 11} y={y - 11} width="22" height="22" style={{ pointerEvents: 'none' }}>
                      <Icon width={22} height={22} color={isActive ? '#020617' : done ? s.color : 'rgba(255,255,255,0.55)'} />
                    </foreignObject>
                    <text
                      x={lx} y={ly} textAnchor={labelX}
                      className="font-sans"
                      fontSize="14" fontWeight={isActive ? 700 : 500}
                      fill={isActive ? '#fff' : 'rgba(255,255,255,0.55)'}
                    >
                      {i + 1}. {s.key[0].toUpperCase() + s.key.slice(1)}
                    </text>
                  </g>
                );
              })}

              {/* travelling coin */}
              <motion.g style={{ x: coinX, y: coinY }}>
                <circle r="9" fill="#FFD166" filter="url(#hiw-glow)" />
                <text y="4" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4A3300">₹</text>
              </motion.g>
            </svg>
          </div>
        </div>

        {/* bottom progress + scroll hint */}
        <div className="relative max-w-7xl w-full mx-auto px-4 sm:px-8 pb-5">
          <div className="h-1 rounded-full bg-white/10 overflow-hidden">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400" style={{ width: bar }} />
          </div>
          <div className="mt-2 flex items-center justify-between text-[12px] text-white/45 font-sans">
            <span className="inline-flex items-center gap-1.5">
              <ArrowDown className={`w-3.5 h-3.5 ${reduce ? '' : 'animate-bounce'}`} />
              {active < N - 1 ? 'Keep scrolling to follow the money' : 'The loop is complete — next: why this is needed'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
