import React, { useRef } from 'react';
import { motion } from 'motion/react';
import type { SimulationParams, SimulationResult } from '../types';
import { PANAMAX_MODEL } from '../data/demoData';
import type { StageFrame } from '../stage/director';
import { StageLabel } from '../stage/VesselStage';
import { GAP, TECHNOLOGIES, VOYAGE_LINES, insightSteps } from '../data/storyContent';
import { SourceButton } from '../components/SourceButton';
import { Beat, Kicker, PlainWords, SceneMeter, usePinProgress, useStageFrames } from './kit';
import { useProgressRange } from '../components/ux/useProgressRange';

const FRAMES: StageFrame[] = [
  { at: 0, state: { cam: [120, 56, 220], target: [-40, 16, 0], fov: 34, mood: 0.9, rotors: 0, spin: 0, wind: 0, smoke: 0.85, drift: 0.6 } },
  { at: 0.12, state: { rotors: 0 } },
  { at: 0.34, state: { rotors: 1, spin: 0.35, cam: [110, 34, 170], target: [-38, 22, 0] } },
  { at: 0.46, state: { spin: 1, wind: 1, smoke: 0.7 } },
  { at: 0.64, state: { cam: [55, 125, 260], target: [0, 8, 0], wind: 0.35, fov: 36 } },
  { at: 1, state: { cam: [0, 300, 160], target: [0, 0, 0], fov: 38, wind: 0, mood: 1.05 } },
];

const cr = (n: number) => n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 1 : 0, maximumFractionDigits: 2 });

/** 03 · The retrofit — rotor sails rise; the money gap; "That is SHIPLOOP". */
export const RetrofitChapter: React.FC<{ params: SimulationParams; result: SimulationResult }> = ({ params, result }) => {
  const ref = useRef<HTMLElement>(null);
  const p = usePinProgress(ref);
  useStageFrames(ref, 'retrofit', FRAMES);
  const rotorLabel = useProgressRange(p, [0.3, 0.36, 0.55, 0.6], [0, 1, 1, 0]);
  const savingLabel = useProgressRange(p, [0.38, 0.44, 0.55, 0.6], [0, 1, 1, 0]);
  const steps = insightSteps(params, result);

  return (
    <section ref={ref} id="retrofit" aria-label="The retrofit and the money gap" className="story-pin h-[440vh] max-sm:h-[360vh]">
      <div className="story-sticky">
        <div className="scene-scrim scene-scrim-left" aria-hidden />
        <SceneMeter p={p} steps={['question', 'rotors', 'gap', 'reveal']} />

        <Beat p={p} from={0} to={0.2} className="beat-left">
          <Kicker num="03">The retrofit</Kicker>
          <h2 className="display-lg mt-5">{VOYAGE_LINES.question}</h2>
          <p className="display-md mt-4 text-accent">{VOYAGE_LINES.answer}</p>
          <p className="story-body mt-5">{TECHNOLOGIES.list}</p>
          <PlainWords id="retrofit" />
        </Beat>

        <Beat p={p} from={0.18} to={0.58} className="beat-left" interactive>
          <p className="story-tag"><span className="story-dot" />Base case · {PANAMAX_MODEL.rotorCount}</p>
          <h2 className="display-lg mt-4">Four Flettner rotor sails.</h2>
          <p className="story-body mt-5">{TECHNOLOGIES.rotorBody}</p>
          <div className="ref-list mt-6">
            <div className="flex items-center gap-2 text-[12px] text-fg-muted">Fuel-saving reference points used on this site <SourceButton evidenceId="TECH-001" /></div>
            {TECHNOLOGIES.references.map(r => (
              <div key={r.label} className={`ref-row ${r.value === '7.5%' ? 'is-base' : ''}`}><span>{r.label}</span><span className="font-mono">{r.value}</span></div>
            ))}
          </div>
        </Beat>

        <StageLabel anchor="rotor2" opacity={rotorLabel}>
          <span className="stage-label-k">Retrofit</span>
          <span className="stage-label-v">4 × medium Flettner rotor</span>
        </StageLabel>
        <StageLabel anchor="waterline" opacity={savingLabel} className="stage-label-good" below>
          <span className="stage-label-k">Modelled fuel saving</span>
          <span className="stage-label-v">−{params.efficiencyImprovementPercent}% · {result.annualFuelSavedTonnes.toLocaleString('en-IN')} t / yr</span>
        </StageLabel>

        <Beat p={p} from={0.56} to={0.78} className="beat-center">
          <h2 className="display-lg">{GAP.canSave}</h2>
          <div className="gap-grid mt-8">
            <div className="gap-card gap-card-today">
              <span className="gap-k">{GAP.todayTitle}</span>
              <span className="gap-v">₹{cr(params.retrofitCostINR)} Cr</span>
              <span className="gap-s">Capital needed now</span>
              <p>{GAP.todayBody}</p>
            </div>
            <div className="gap-bridge" aria-hidden><span /></div>
            <div className="gap-card gap-card-tomorrow">
              <span className="gap-k">{GAP.tomorrowTitle}</span>
              <span className="gap-v">₹{result.grossAnnualSavingsINR.toFixed(2)} Cr / yr</span>
              <span className="gap-s">Fuel saved later</span>
              <p>{GAP.tomorrowBody}</p>
            </div>
          </div>
          <p className="story-body mx-auto mt-7 text-center">{GAP.capexNote} {GAP.bridge}</p>
        </Beat>

        <Beat p={p} from={0.76} to={1} className="beat-center">
          <p className="story-tag justify-center">The core idea</p>
          <h2 className="display-lg mt-4 max-w-4xl mx-auto">{GAP.reveal}</h2>
          <Reveal p={p} />
          <div className="insight-row mt-9">
            {steps.map((s, i) => <InsightStep key={s.k} s={s} p={p} start={0.86 + i * 0.035} last={i === steps.length - 1} />)}
          </div>
          <p className="mt-7 text-center text-[12.5px] tracking-[0.12em] uppercase text-fg-subtle">{GAP.tagline}</p>
        </Beat>
      </div>
    </section>
  );
};

const Reveal: React.FC<{ p: ReturnType<typeof usePinProgress> }> = ({ p }) => {
  const o = useProgressRange(p, [0.81, 0.85], [0, 1]);
  const s = useProgressRange(p, [0.81, 0.86], [0.94, 1]);
  return (
    <motion.p style={{ opacity: o, scale: s }} className="reveal-that mt-6">
      That is <span className="reveal-brand">SHIP<span>LOOP</span></span>.
    </motion.p>
  );
};

const InsightStep: React.FC<{ s: ReturnType<typeof insightSteps>[number]; p: ReturnType<typeof usePinProgress>; start: number; last: boolean }> = ({ s, p, start, last }) => {
  const o = useProgressRange(p, [start, start + 0.04], [0, 1]);
  const y = useProgressRange(p, [start, start + 0.04], [18, 0]);
  return (
    <>
      <motion.div style={{ opacity: o, y }} className="insight-step">
        <span className="insight-k">{s.k} · {s.label}</span>
        <span className="insight-v">{s.value}</span>
        <p>{s.body}</p>
      </motion.div>
      {!last && <span className="insight-arrow" aria-hidden>→</span>}
    </>
  );
};
