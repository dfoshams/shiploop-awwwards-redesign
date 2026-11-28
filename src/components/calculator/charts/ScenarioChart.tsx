import React from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useReducedMotion } from 'motion/react';
import type { analyseScenarios } from '../../../logic/projectAnalysis';
import { ChartCard, WhenVisible } from './ChartCard';
import { TooltipBox } from './ChartTooltip';
import { ANIM, CHART, axisLine, endLabel, tickStyle } from './theme';
import { cr, crTick, ratio, years } from '../format';

type Scenarios = ReturnType<typeof analyseScenarios>;

/** Conservative / expected / optimistic — the model's own scenario multipliers. */
export const ScenarioChart: React.FC<{ scenarios: Scenarios; active: string; id?: string }> = ({ scenarios, active, id }) => {
  const reduce = useReducedMotion();
  const L = scenarios[0].analysis.options.lifetimeYears;
  const data = scenarios.map((s, i) => ({
    name: s.label, key: s.key, value: s.analysis.cumulativeOwnerCr, fill: CHART.ramp[i],
    savings: s.analysis.run.availableSavingsCr, payback: s.analysis.paybackYears, dscr: s.analysis.run.dscr, note: s.note,
  }));

  return (
    <ChartCard
      id={id}
      title="Scenario comparison"
      subtitle={`Owner cash flow over ${L} years under three performance cases, ₹ crore.`}
      table={{
        caption: 'Results under conservative, expected and optimistic scenarios',
        columns: ['Scenario', 'Assumption', 'Retained savings (₹ Cr/yr)', 'Payback', 'Coverage (DSCR)', `Owner cash, ${L} yrs (₹ Cr)`],
        rows: data.map(d => [d.name, d.note, d.savings.toFixed(2), years(d.payback), ratio(d.dscr), d.value.toFixed(2)]),
      }}
      footer={
        <ul className="grid sm:grid-cols-3 gap-2">
          {data.map(d => (
            <li key={d.key} className={`rounded-md border px-2.5 py-2 ${d.key === active ? 'border-line-strong bg-ink-850' : 'border-line'}`}>
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-fg">
                <span aria-hidden className="w-2.5 h-2.5 rounded-[3px]" style={{ background: d.fill }} />{d.name}
                {d.key === active && <span className="calc-optional ml-auto">Active</span>}
              </div>
              <div className="mt-1 text-[11.5px] text-fg-muted">{d.note}</div>
              <div className="mt-1 text-[11.5px] text-fg-muted">Payback <span className="font-mono text-fg">{years(d.payback)}</span> · DSCR <span className="font-mono text-fg">{ratio(d.dscr)}</span></div>
            </li>
          ))}
        </ul>
      }
    >
      <div className="h-[160px]">
        <WhenVisible><ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 84, bottom: 4, left: 4 }} barCategoryGap={14}>
            <CartesianGrid horizontal={false} stroke={CHART.grid} />
            <XAxis type="number" tick={tickStyle} tickFormatter={crTick} axisLine={axisLine} tickLine={false} />
            <YAxis type="category" dataKey="name" tick={{ ...tickStyle, fontFamily: 'var(--font-sans)', fontSize: 12 }} width={96} axisLine={axisLine} tickLine={false} />
            <ReferenceLine x={0} stroke={CHART.axis} />
            <Tooltip
              cursor={{ fill: 'rgba(148,163,184,0.06)' }}
              content={({ active: on, payload }: any) => on && payload?.length ? (
                <TooltipBox
                  title={`${payload[0].payload.name} scenario`}
                  note={payload[0].payload.note}
                  rows={[
                    { label: `owner cash over ${L} yrs`, value: cr(payload[0].payload.value), color: payload[0].payload.fill },
                    { label: 'payback', value: years(payload[0].payload.payback) },
                    { label: 'debt-service coverage', value: ratio(payload[0].payload.dscr) },
                  ]}
                />
              ) : null}
            />
            <Bar dataKey="value" barSize={22} radius={[0, 4, 4, 0]} isAnimationActive={!reduce} animationDuration={ANIM.duration} animationEasing={ANIM.easing}>
              {data.map(d => <Cell key={d.key} fill={d.fill} />)}
              <LabelList dataKey="value" content={endLabel(v => cr(v))} />
            </Bar>
          </BarChart>
        </ResponsiveContainer></WhenVisible>
      </div>
    </ChartCard>
  );
};
