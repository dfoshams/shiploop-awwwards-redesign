import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Building2, Pause, Play, ShieldCheck, Ship, Wrench } from 'lucide-react';
import { FEET_FLOW, FeetActor, FeetPath } from '../../data/feetData';
import { SourceButton } from '../SourceButton';
import { StageRail, StatusBadge, useAutoAdvance, EASE } from '../ui/kit';
import { RealisticShip } from '../ux/RealisticShip';

/* Diagram geometry (viewBox 0 0 800 440) */
const POS: Record<FeetActor, { x: number; y: number }> = {
  fund: { x: 120, y: 78 },
  tech: { x: 680, y: 78 },
  vessel: { x: 400, y: 224 },
  owner: { x: 120, y: 368 },
  verifier: { x: 680, y: 368 },
};

const ACTORS: { key: FeetActor; label: string; sub: string; Icon: React.ElementType }[] = [
  { key: 'fund', label: 'FEET fund', sub: 'Financier & lessor', Icon: Building2 },
  { key: 'tech', label: 'Technology provider', sub: 'Supplies & installs', Icon: Wrench },
  { key: 'owner', label: 'Shipowner', sub: 'Lessee & operator', Icon: Ship },
  { key: 'verifier', label: 'Independent verifier', sub: 'Audits the savings', Icon: ShieldCheck },
];

type Kind = 'money' | 'equipment' | 'data';
const COLORS: Record<Kind, string> = { money: '#22d3ee', equipment: '#a5b4fc', data: '#34d399' };

const PATHS: Record<FeetPath, { d: string; kind: Kind; label: string; lx: number; ly: number }> = {
  assess:    { d: 'M150,350 C250,300 300,250 360,232', kind: 'data', label: 'Ship & technology assessed', lx: 238, ly: 318 },
  capital:   { d: 'M170,70 C330,40 470,40 630,70', kind: 'money', label: 'Pays for equipment, installation & monitoring', lx: 400, ly: 34 },
  lease:     { d: 'M110,112 C92,190 92,262 110,334', kind: 'money', label: 'Equipment lease', lx: 64, ly: 222 },
  install:   { d: 'M650,110 C590,170 520,200 450,214', kind: 'equipment', label: 'Installs the technology', lx: 588, ly: 150 },
  operate:   { d: 'M160,360 C250,320 310,262 356,240', kind: 'equipment', label: 'Operates the ship', lx: 232, ly: 290 },
  data:      { d: 'M446,240 C520,280 590,320 640,352', kind: 'data', label: 'Sensor data', lx: 574, ly: 300 },
  statement: { d: 'M640,390 C470,430 330,430 160,390', kind: 'data', label: 'Verified-savings statement', lx: 400, ly: 428 },
  payments:  { d: 'M134,334 C152,262 152,190 134,112', kind: 'money', label: 'Lease + performance payments', lx: 202, ly: 222 },
  transfer:  { d: 'M96,112 C70,190 70,262 96,334', kind: 'equipment', label: 'Ownership at lease end', lx: 40, ly: 300 },
};

/**
 * Interactive explainer of the real FEET pay-as-you-save mechanism (GCMD /
 * AIM Horizon). Each stage highlights the parties involved and animates what
 * moves between them. Content is limited to what public sources report.
 */
export const FeetFlow: React.FC = () => {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState(0);
  const auto = useAutoAdvance(FEET_FLOW.length, stage, setStage, 5200);
  const s = FEET_FLOW[stage];
  const active = new Set(s.paths);
  const involved = new Set(s.actors);

  return (
    <div ref={auto.ref} {...auto.hoverProps} className="ui-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="ui-subtitle">How FEET works, stage by stage</h3>
          <p className="mt-1 text-[13.5px] text-fg-muted">Select a stage — the parties involved light up and the lines show what moves between them.</p>
        </div>
        <div className="flex items-center gap-2">
          <ul className="hidden sm:flex items-center gap-3 text-[12px] text-fg-muted" aria-label="Line colours">
            <li className="flex items-center gap-1.5"><span className="w-4 h-[2px] rounded" style={{ background: COLORS.money }} />Money</li>
            <li className="flex items-center gap-1.5"><span className="w-4 h-[2px] rounded" style={{ background: COLORS.equipment }} />Equipment &amp; ownership</li>
            <li className="flex items-center gap-1.5"><span className="w-4 h-[2px] rounded" style={{ background: COLORS.data }} />Data &amp; verification</li>
          </ul>
          {!reduce && (
            <button type="button" onClick={() => (auto.held ? auto.resume() : auto.hold())} className="calc-btn-secondary !h-8 !px-2.5" aria-label={auto.held ? 'Resume auto-play' : 'Pause auto-play'}>
              {auto.held ? <Play className="w-3.5 h-3.5" aria-hidden /> : <Pause className="w-3.5 h-3.5" aria-hidden />}
            </button>
          )}
        </div>
      </div>

      <div className="mt-5">
        <StageRail stages={FEET_FLOW.map(f => ({ key: f.key, label: f.label }))} active={stage} onSelect={i => { auto.hold(); setStage(i); }} idPrefix="feet-flow" ariaLabel="FEET stages" playing={auto.playing} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-start">
        {/* Diagram */}
        <div className="relative rounded-xl border border-line bg-ink-950/60 overflow-x-auto" tabIndex={0} aria-label="FEET flow diagram (scrolls sideways on small screens)">
          <svg viewBox="0 0 800 440" className="block w-full min-w-[620px] h-auto" role="img" aria-label={`FEET stage ${stage + 1}: ${s.label}. ${s.moves}.`}>
            <defs>
              {(Object.keys(PATHS) as FeetPath[]).map(k => <path key={k} id={`feet-p-${k}`} d={PATHS[k].d} />)}
            </defs>
            {/* faint grid */}
            {Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} x1={i * 100} y1="0" x2={i * 100} y2="440" stroke="rgb(148 163 184 / 0.05)" />)}
            {Array.from({ length: 5 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 110} x2="800" y2={i * 110} stroke="rgb(148 163 184 / 0.05)" />)}

            {(Object.keys(PATHS) as FeetPath[]).map(k => {
              const p = PATHS[k];
              const on = active.has(k);
              return (
                <g key={k}>
                  <path d={p.d} className={`flow-line ${on ? 'is-live' : ''}`} style={{ ['--flow-color' as string]: COLORS[p.kind], opacity: on ? 1 : 0.35 }} />
                  {on && !reduce && [0, 0.5].map(off => (
                    <circle key={off} r="4.5" fill={COLORS[p.kind]}>
                      <animateMotion dur="2.4s" repeatCount="indefinite" begin={`${off * 2.4}s`}><mpath href={`#feet-p-${k}`} /></animateMotion>
                    </circle>
                  ))}
                  {on && (
                    <motion.text initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} x={p.lx} y={p.ly} textAnchor="middle" className="feet-path-label" fill={COLORS[p.kind]}>{p.label}</motion.text>
                  )}
                </g>
              );
            })}

            {/* vessel */}
            <g opacity={involved.has('vessel') ? 1 : 0.5} style={{ transition: 'opacity 0.3s' }}>
              <ellipse cx={POS.vessel.x} cy={POS.vessel.y + 8} rx="118" ry="9" fill="rgb(34 211 238 / 0.07)" />
              <RealisticShip rotors={stage >= 2} smoke={stage >= 3 ? 0.08 : 0.35} animate={!reduce} showReflection={false} svgProps={{ x: 292, y: 150, width: 216, height: 71 }} />
              <text x={POS.vessel.x} y={POS.vessel.y + 34} textAnchor="middle" className="feet-node-sub" fill="#9aa8ba">The vessel{stage >= 2 ? ' · retrofit fitted' : ''}</text>
              {stage === 3 && <text x={POS.vessel.x} y={POS.vessel.y - 86} textAnchor="middle" className="feet-path-label" fill={COLORS.data}>Fuel burn ↓ · savings accrue</text>}
            </g>

            {/* actor nodes */}
            {ACTORS.map(a => {
              const pos = POS[a.key];
              const on = involved.has(a.key);
              return (
                <g key={a.key} opacity={on ? 1 : 0.4} style={{ transition: 'opacity 0.3s' }}>
                  <rect x={pos.x - 92} y={pos.y - 30} width="184" height="60" rx="12" fill="#0a1527" stroke={on ? '#22d3ee' : 'rgb(148 163 184 / 0.3)'} strokeWidth={on ? 1.6 : 1} />
                  <text x={pos.x} y={pos.y - 4} textAnchor="middle" className="feet-node-title" fill="#e8eef6">{a.label}</text>
                  <text x={pos.x} y={pos.y + 15} textAnchor="middle" className="feet-node-sub" fill="#9aa8ba">{a.sub}</text>
                </g>
              );
            })}
          </svg>
          <div className="absolute left-3 bottom-3 sm:hidden flex gap-3 text-[11px] text-fg-muted">
            <span style={{ color: COLORS.money }}>— money</span><span style={{ color: COLORS.equipment }}>— equipment</span><span style={{ color: COLORS.data }}>— data</span>
          </div>
        </div>
        <p className="sm:hidden -mt-3.5 text-[11.5px] text-fg-subtle">Swipe the diagram sideways to see every party.</p>

        {/* Stage detail */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={s.key}
            id="feet-flow-panel"
            role="tabpanel"
            aria-labelledby={`feet-flow-tab-${stage}`}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            <div className="ui-label">Stage {stage + 1} of {FEET_FLOW.length}</div>
            <h4 className="mt-1 font-display text-[19px] font-bold leading-snug text-fg">{s.title}</h4>
            <p className="mt-2 text-[14.5px] leading-relaxed text-fg-muted">{s.body}</p>
            <dl className="mt-4 space-y-3 text-[13.5px]">
              <div>
                <dt className="ui-label">Who is involved</dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">
                  {s.actors.map(a => (
                    <span key={a} className="inline-flex items-center h-6 px-2 rounded-md border border-line-strong text-[12px] text-fg">
                      {a === 'vessel' ? 'The vessel' : ACTORS.find(x => x.key === a)?.label}
                    </span>
                  ))}
                </dd>
              </div>
              <div><dt className="ui-label">What moves</dt><dd className="mt-1 text-fg">{s.moves}</dd></div>
              <div>
                <dt className="ui-label flex items-center gap-2">Publicly confirmed <StatusBadge kind="confirmed" label="Source" /><SourceButton evidenceId={s.evidenceId} /></dt>
                <dd className="mt-1 text-fg-muted leading-relaxed">{s.confirmed}</dd>
              </div>
              {s.note && <div><dt className="ui-label text-warning">Not public / varies</dt><dd className="mt-1 text-fg-muted leading-relaxed">{s.note}</dd></div>}
            </dl>
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="mt-5 border-t border-line pt-4 text-[13px] leading-relaxed text-fg-muted">
        <strong className="text-fg font-semibold">The relationship in one line:</strong> FEET finances the retrofit upfront → the ship saves fuel → independently verified savings determine the performance part of the shipowner’s payments, which repay FEET.
        FEET is a fund of the Global Centre for Maritime Decarbonisation and AIM Horizon Investments — not a SHIPLOOP scheme — and individual agreements can differ.
      </p>
    </div>
  );
};
