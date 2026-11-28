import React from 'react';
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useReducedMotion } from 'motion/react';
import type { SensitivityRow } from '../../../logic/projectAnalysis';
import { ChartCard, Legend, WhenVisible } from './ChartCard';
import { TooltipBox } from './ChartTooltip';
import { ANIM, CHART, axisLine, symmetricTicks, tickStyle } from './theme';
import { cr, crSigned } from '../format';

/**
 * Sensitivity (tornado): how far the owner's cumulative cash flow moves when one
 * input changes and everything else stays at the entered values.
 */
export const SensitivityChart: React.FC<{ base: number; rows: SensitivityRow[]; lifetime: number }> = ({ base, rows, lifetime }) => {
  const reduce = useReducedMotion();
  const data = rows.map(r => ({
    driver: r.driver,
    down: Math.min(0, r.lowValue - base),
    up: Math.max(0, r.highValue - base),
    lowLabel: r.lowLabel, highLabel: r.highLabel, lowValue: r.lowValue, highValue: r.highValue,
  }));
  const span = Math.max(0.5, ...data.map(d => Math.max(Math.abs(d.down), Math.abs(d.up))));
  const axis = symmetricTicks(span);
  const tick = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}₹${Math.abs(Math.round(v * 10) / 10)}`;

  return (
    <ChartCard
      title="Sensitivity"
      subtitle={`Change in owner cash flow over ${lifetime} years when one input moves, ₹ crore vs the expected case.`}
      legend={<Legend items={[{ label: 'Unfavourable change', color: CHART.divDown }, { label: 'Favourable change', color: CHART.divUp }]} />}
      table={{
        caption: 'Sensitivity of owner cash flow to individual inputs',
        columns: ['Input', 'Unfavourable setting', 'Owner cash (₹ Cr)', 'Favourable setting', 'Owner cash (₹ Cr)'],
        rows: data.map(d => [d.driver, d.lowLabel, d.lowValue.toFixed(2), d.highLabel, d.highValue.toFixed(2)]),
      }}
      footer={<span>Expected case: <strong className="text-fg font-medium">{cr(base)}</strong>. Fuel price and achieved fuel saving move results identically because savings are their product. Bars are uneven where a change pushes savings below scheduled debt service.</span>}
    >
      <div className="h-[200px]">
        <WhenVisible><ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" stackOffset="sign" margin={{ top: 4, right: 16, bottom: 4, left: 4 }} barCategoryGap={16}>
            <CartesianGrid horizontal={false} stroke={CHART.grid} />
            <XAxis type="number" domain={axis.domain} ticks={axis.ticks} tick={tickStyle} tickFormatter={tick} axisLine={axisLine} tickLine={false} />
            <YAxis type="category" dataKey="driver" tick={{ ...tickStyle, fontFamily: 'var(--font-sans)', fontSize: 12 }} width={132} axisLine={false} tickLine={false} />
            <ReferenceLine x={0} stroke={CHART.textMuted} />
            <Tooltip
              cursor={{ fill: 'rgba(148,163,184,0.06)' }}
              content={({ active, payload }: any) => active && payload?.length ? (
                <TooltipBox
                  title={payload[0].payload.driver}
                  rows={[
                    { label: `at ${payload[0].payload.lowLabel}`, value: `${cr(payload[0].payload.lowValue)} (${crSigned(payload[0].payload.lowValue - base)})`, color: CHART.divDown },
                    { label: `at ${payload[0].payload.highLabel}`, value: `${cr(payload[0].payload.highValue)} (${crSigned(payload[0].payload.highValue - base)})`, color: CHART.divUp },
                  ]}
                />
              ) : null}
            />
            <Bar dataKey="down" stackId="s" fill={CHART.divDown} barSize={16} radius={[4, 0, 0, 4]} isAnimationActive={!reduce} animationDuration={ANIM.duration} animationEasing={ANIM.easing} />
            <Bar dataKey="up" stackId="s" fill={CHART.divUp} barSize={16} radius={[0, 4, 4, 0]} isAnimationActive={!reduce} animationDuration={ANIM.duration} animationEasing={ANIM.easing} />
          </BarChart>
        </ResponsiveContainer></WhenVisible>
      </div>
    </ChartCard>
  );
};
