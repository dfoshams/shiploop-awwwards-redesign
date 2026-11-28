import React from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useReducedMotion } from 'motion/react';
import type { PreciseRun } from '../../../logic/projectAnalysis';
import { ChartCard, WhenVisible } from './ChartCard';
import { TooltipBox } from './ChartTooltip';
import { ANIM, CHART, axisLine, endLabel, tickStyle } from './theme';
import { cr, int, pct, tonnes } from '../format';

/** Baseline vs post-retrofit annual fuel consumption (one measure: tonnes per year). */
export const FuelComparisonChart: React.FC<{ run: PreciseRun; baselineTonnes: number }> = ({ run, baselineTonnes }) => {
  const reduce = useReducedMotion();
  const after = run.postRetrofitFuelTonnes;
  const saved = run.fuelSavedTonnes;
  // Effective fuel price for the active scenario, derived from the model's own outputs
  const effPrice = saved > 0 ? (run.grossSavingsCr * 1e7) / saved : 0;
  const costBefore = (baselineTonnes * effPrice) / 1e7;
  const costAfter = costBefore - run.grossSavingsCr;
  const data = [
    { name: 'Before retrofit', tonnes: baselineTonnes, fill: CHART.deemphasis },
    { name: 'After retrofit', tonnes: after, fill: CHART.slot1 },
  ];
  const compact = baselineTonnes >= 10000;
  const tick = (v: number) => (v === 0 ? '0' : compact ? `${(v / 1000).toLocaleString('en-IN', { maximumFractionDigits: 1 })}K` : int(v));

  return (
    <ChartCard
      title="Fuel consumption"
      subtitle="Annual fuel burned before and after the retrofit, tonnes per year."
      table={{
        caption: 'Annual fuel consumption and cost before and after the retrofit',
        columns: ['', 'Fuel (t/yr)', 'Fuel cost (₹ Cr/yr)'],
        rows: [
          ['Before retrofit', int(baselineTonnes), costBefore.toFixed(2)],
          ['After retrofit', int(after), costAfter.toFixed(2)],
          ['Saved', int(saved), run.grossSavingsCr.toFixed(2)],
        ],
      }}
      footer={
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2">
          <div><dt>Fuel saved</dt><dd className="calc-dd">{tonnes(saved)}/yr</dd></div>
          <div><dt>Reduction</dt><dd className="calc-dd">{pct(baselineTonnes > 0 ? (saved / baselineTonnes) * 100 : 0)}</dd></div>
          <div><dt>Fuel cost saved</dt><dd className="calc-dd">{cr(run.grossSavingsCr)}/yr</dd></div>
          <div><dt>CO₂ avoided</dt><dd className="calc-dd">{tonnes(run.co2AvoidedTonnes)}/yr</dd></div>
        </dl>
      }
    >
      <div className="h-[150px]">
        <WhenVisible><ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 84, bottom: 4, left: 4 }} barCategoryGap={18}>
            <CartesianGrid horizontal={false} stroke={CHART.grid} />
            <XAxis type="number" tick={tickStyle} tickFormatter={tick} axisLine={axisLine} tickLine={false} domain={[0, 'dataMax']} />
            <YAxis type="category" dataKey="name" tick={{ ...tickStyle, fontFamily: 'var(--font-sans)', fontSize: 12 }} width={118} axisLine={axisLine} tickLine={false} />
            <Tooltip
              cursor={{ fill: 'rgba(148,163,184,0.06)' }}
              content={({ active, payload }: any) => active && payload?.length ? (
                <TooltipBox title={payload[0].payload.name} rows={[{ label: 'tonnes per year', value: int(payload[0].value), color: payload[0].payload.fill }]} />
              ) : null}
            />
            <Bar dataKey="tonnes" barSize={22} radius={[0, 4, 4, 0]} isAnimationActive={!reduce} animationDuration={ANIM.duration} animationEasing={ANIM.easing}>
              {data.map(d => <Cell key={d.name} fill={d.fill} />)}
              <LabelList dataKey="tonnes" content={endLabel(v => tonnes(v))} />
            </Bar>
          </BarChart>
        </ResponsiveContainer></WhenVisible>
      </div>
    </ChartCard>
  );
};
