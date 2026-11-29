import React, { useMemo, useRef } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';
import type { SimulationParams } from '../types';
import type { StageFrame } from '../stage/director';
import { PLATFORM } from '../data/storyContent';
import { Beat, usePinProgress, useStageFrames } from './kit';
import { useProgressRange } from '../components/ux/useProgressRange';

const FRAMES: StageFrame[] = [
  { at: 0, state: { cam: [230, 26, 240], target: [10, 14, 0], fov: 34, mood: 1.1, ring: 0, rotors: 1, spin: 1, opacity: 0.7, drift: 0.5 } },
  { at: 0.55, state: { cam: [300, 12, 170], target: [40, 16, 0], opacity: 0.5 } },
  { at: 0.9, state: { opacity: 0 } },
  { at: 1, state: { opacity: 0 } },
];

/** Between the loop and the calculator: the ship dims behind its LoopEngine panel. */
export const ENGINE_FRAMES: StageFrame[] = [
  { at: 0, state: { cam: [-104, 560, 170], target: [-114, 0, 0], ring: 1, ringStep: 6, opacity: 1 } },
  { at: 0.3, state: { opacity: 0.4 } },
  { at: 1, state: { cam: [230, 26, 240], target: [10, 14, 0], ring: 0, opacity: 0.6, fov: 34 } },
];

export const EngineStage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useStageFrames(ref, 'engine', ENGINE_FRAMES, 'pass');
  return <div ref={ref} className="engine-wrap">{children}</div>;
};

/**
 * The hand-off: the vessel's figures leave the ship and line up as the
 * calculator's first inputs — the same live values, about to become editable.
 */
export const Handoff: React.FC<{ params: SimulationParams }> = ({ params }) => {
  const ref = useRef<HTMLElement>(null);
  const p = usePinProgress(ref);
  useStageFrames(ref, 'handoff', FRAMES);
  const narrow = typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches;

  const chips = useMemo(() => [
    { k: 'Annual fuel', v: `${params.annualFuelConsumption.toLocaleString('en-IN')} t` },
    { k: 'Fuel price', v: `₹${params.fuelPricePerTonneINR.toLocaleString('en-IN')} / t` },
    { k: 'Days at sea', v: `${params.operatingDays}` },
    { k: 'Retrofit CAPEX', v: `₹${params.retrofitCostINR} Cr` },
    { k: 'Fuel saving', v: `${params.efficiencyImprovementPercent}%` },
  ], [params]);

  const scatter = narrow
    ? [[22, 30], [76, 24], [80, 46], [20, 52], [52, 40]]
    : [[16, 30], [80, 22], [86, 56], [22, 64], [60, 74]];
  const row = narrow
    ? chips.map((_, i) => [i < 3 ? 18 + i * 32 : 34 + (i - 3) * 32, i < 3 ? 76 : 86])
    : chips.map((_, i) => [50 + (i - 2) * 17, 80]);

  return (
    <section ref={ref} id="handoff" aria-label="From the vessel to the calculator" className="story-pin h-[210vh] max-sm:h-[180vh]">
      <div className="story-sticky">
        <div className="handoff-glow" aria-hidden />
        <Beat p={p} from={0} to={1} className="beat-top-center">
          <p className="story-tag justify-center">From story to model</p>
          <h2 className="display-lg mt-4 text-center">Now run it on your vessel.</h2>
          <p className="story-body mx-auto mt-4 text-center">Every figure you have seen comes from one financial model. The calculator below opens it up — change anything and every result recalculates.</p>
          <ol className="pipeline mt-6" aria-label="What SHIPLOOP does">
            {PLATFORM.pipeline.map((s, i) => (
              <li key={s}><span className="font-mono">{String(i + 1).padStart(2, '0')}</span>{s}</li>
            ))}
          </ol>
          <p className="mx-auto mt-4 max-w-2xl text-center text-[12.5px] leading-relaxed text-fg-subtle">{PLATFORM.isNot}</p>
        </Beat>
        {chips.map((c, i) => (
          <Chip key={c.k} p={p} from={scatter[i]} to={row[i]} label={c.k} value={c.v} delay={i * 0.025} />
        ))}
      </div>
    </section>
  );
};

const Chip: React.FC<{ p: MotionValue<number>; from: number[]; to: number[]; label: string; value: string; delay: number }> = ({ p, from, to, label, value, delay }) => {
  const x = useProgressRange(p, [0.12 + delay, 0.62 + delay], [from[0], to[0]]);
  const y = useProgressRange(p, [0.12 + delay, 0.62 + delay], [from[1], to[1]]);
  const left = useTransform(x, v => `${v}%`);
  const top = useTransform(y, v => `${v}%`);
  const o = useProgressRange(p, [0, 0.08, 0.86, 0.97], [0, 1, 1, 0]);
  const glow = useProgressRange(p, [0.55, 0.7], [0, 1]);
  const border = useTransform(glow, g => `rgb(34 211 238 / ${0.18 + g * 0.42})`);
  return (
    <motion.div className="handoff-chip" style={{ left, top, opacity: o, borderColor: border }} aria-hidden>
      <span className="handoff-chip-k">{label}</span>
      <span className="handoff-chip-v">{value}</span>
    </motion.div>
  );
};
