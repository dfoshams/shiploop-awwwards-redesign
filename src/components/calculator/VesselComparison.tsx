import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { SimulationParams } from '../../types';
import type { PreciseRun } from '../../logic/projectAnalysis';
import { RealisticShip } from '../ux/RealisticShip';
import { SourceButton } from '../SourceButton';
import { cr, int } from './format';

/** Vessel analysis: the same ship before and after the retrofit. */
export const VesselComparison: React.FC<{ params: SimulationParams; run: PreciseRun }> = ({ params, run }) => {
  const reduce = useReducedMotion();
  const effPrice = run.fuelSavedTonnes > 0 ? (run.grossSavingsCr * 1e7) / run.fuelSavedTonnes : params.fuelPricePerTonneINR;
  const before = { fuel: params.annualFuelConsumption, spend: (params.annualFuelConsumption * effPrice) / 1e7, grade: run.result.ciiRatingImprovement.before };
  const after = { fuel: run.postRetrofitFuelTonnes, spend: (run.postRetrofitFuelTonnes * effPrice) / 1e7, grade: run.result.ciiRatingImprovement.after };
  const index = params.annualFuelConsumption > 0 ? (after.fuel / params.annualFuelConsumption) * 100 : 100;

  const Panel: React.FC<{ title: string; tag: string; data: typeof before; rotors: boolean; smoke: number; accent: string }> = ({ title, tag, data, rotors, smoke, accent }) => (
    <div className="rounded-md border border-line p-3">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold text-fg">{title}</span>
        <span className="font-mono text-[11.5px] text-fg-muted">{tag}</span>
      </div>
      <div className="mt-2 h-20 rounded-[4px] bg-gradient-to-b from-[#0b1a30] to-[#060e1b] px-2 pt-3 overflow-hidden">
        <RealisticShip className="w-full h-full" rotors={rotors} smoke={smoke} accent={accent} showReflection={false} animate={!reduce} />
      </div>
      <dl className="mt-2.5 space-y-1 text-[12px]">
        <div className="flex justify-between"><dt className="text-fg-muted">Annual fuel burn</dt><dd className="font-mono text-fg">{int(data.fuel)} t</dd></div>
        <div className="flex justify-between"><dt className="text-fg-muted">Annual fuel spend</dt><dd className="font-mono text-fg">{cr(data.spend)}</dd></div>
        <div className="flex justify-between items-center"><dt className="text-fg-muted inline-flex items-center gap-1">CII carbon rating <SourceButton evidenceId="POLICY-002" /></dt><dd className="font-mono text-fg">Grade {data.grade}</dd></div>
      </dl>
    </div>
  );

  return (
    <motion.section
      id="calc-vessel"
      aria-labelledby="vessel-compare-title"
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="calc-card"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="vessel-compare-title" className="calc-card-title">Vessel analysis</h3>
        <span className="text-[12px] text-fg-muted">Fuel index after retrofit <span className="font-mono text-fg">{index.toFixed(1)}%</span> of today</span>
      </div>
      <p className="mt-0.5 text-[12.5px] text-fg-muted">The same vessel before and after the retrofit. CII grades are the core model's indicative estimate, not an official rating.</p>
      <div className="mt-4 grid md:grid-cols-2 gap-3">
        <Panel title="Before — conventional" tag="100% fuel index" data={before} rotors={false} smoke={1} accent="#94a3b8" />
        <Panel title="After — SHIPLOOP retrofit" tag={`${index.toFixed(1)}% fuel index`} data={after} rotors smoke={0.12} accent="#22d3ee" />
      </div>
    </motion.section>
  );
};
