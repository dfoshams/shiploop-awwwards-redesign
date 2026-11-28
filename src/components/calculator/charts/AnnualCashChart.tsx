import React from 'react';
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useReducedMotion } from 'motion/react';
import type { ProjectAnalysis } from '../../../logic/projectAnalysis';
import { ChartCard, Legend, WhenVisible } from './ChartCard';
import { TooltipBox } from './ChartTooltip';
import { ANIM, CHART, axisLine, tickStyle } from './theme';
import { cr, crTick } from '../format';

/**
 * Financial savings over time: where each year's retained fuel savings go —
 * debt service, the lender's profit share, the owner — with optional O&M shown
 * below the baseline. Colours follow the entity, so hiding an empty series never
 * repaints the others.
 */
export const AnnualCashChart: React.FC<{ analysis: ProjectAnalysis }> = ({ analysis }) => {
  const reduce = useReducedMotion();
  const rows = analysis.rows.slice(1);
  const data = rows.map(r => ({
    year: `Y${r.year}`,
    debt: r.debtServiceCr,
    lender: r.bankProfitCr,
    owner: r.ownerCashCr + r.maintenanceCr,
    om: -r.maintenanceCr,
  }));
  const hasLender = rows.some(r => r.bankProfitCr > 0.0001);
  const hasOM = rows.some(r => r.maintenanceCr > 0.0001);
  const hasDebt = rows.some(r => r.debtServiceCr > 0.0001);
  const series = [
    { key: 'debt', label: 'Debt service to lender', color: CHART.slot1, show: hasDebt },
    { key: 'lender', label: 'Lender profit share', color: CHART.slot2, show: hasLender },
    { key: 'owner', label: 'Retained by owner', color: CHART.slot3, show: true },
    { key: 'om', label: 'Maintenance & operating cost', color: CHART.slot4, show: hasOM },
  ].filter(s => s.show);
  const total = rows.reduce((s, r) => s + r.savingsCr, 0);

  return (
    <ChartCard
      title="Annual savings and where they go"
      subtitle="Owner-side fuel savings each year, split between the lender and the owner, ₹ crore per year."
      legend={<Legend items={series.map(s => ({ label: s.label, color: s.color }))} />}
      table={{
        caption: 'Annual allocation of fuel savings by year',
        columns: ['Year', 'Savings', ...series.map(s => s.label)].map(c => c === 'Savings' ? 'Savings (₹ Cr)' : c),
        rows: rows.map((r, i) => [`Year ${r.year}`, r.savingsCr.toFixed(2), ...series.map(s => (data[i] as any)[s.key].toFixed(2))]),
      }}
      footer={<span>Total retained savings over {rows.length} years: <strong className="text-fg font-medium">{cr(total)}</strong>. During the loan, savings first cover scheduled debt service; any surplus goes to the owner.</span>}
    >
      <div className="h-[240px]">
        <WhenVisible><ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} stackOffset="sign" margin={{ top: 8, right: 8, bottom: 4, left: 4 }} barCategoryGap="28%">
            <CartesianGrid vertical={false} stroke={CHART.grid} />
            <XAxis dataKey="year" tick={tickStyle} axisLine={axisLine} tickLine={false} interval={rows.length > 15 ? 1 : 0} />
            <YAxis tick={tickStyle} tickFormatter={crTick} axisLine={false} tickLine={false} width={48} />
            <ReferenceLine y={0} stroke={CHART.axis} />
            <Tooltip
              cursor={{ fill: 'rgba(148,163,184,0.06)' }}
              content={({ active, payload, label }: any) => active && payload?.length ? (
                <TooltipBox
                  title={String(label).replace('Y', 'Year ')}
                  rows={series.map(s => ({ label: s.label.toLowerCase(), value: cr((payload[0].payload as any)[s.key]), color: s.color }))}
                />
              ) : null}
            />
            {series.map((s, i) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                stackId="alloc"
                fill={s.color}
                maxBarSize={24}
                stroke={CHART.surface}
                strokeWidth={2}
                radius={s.key === 'om' ? [0, 0, 4, 4] : i === series.filter(x => x.key !== 'om').length - 1 ? [4, 4, 0, 0] : 0}
                isAnimationActive={!reduce}
                animationDuration={ANIM.duration}
                animationEasing={ANIM.easing}
              />
            ))}
          </BarChart>
        </ResponsiveContainer></WhenVisible>
      </div>
    </ChartCard>
  );
};
