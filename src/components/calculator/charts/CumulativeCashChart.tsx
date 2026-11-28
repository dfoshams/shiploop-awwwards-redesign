import React from 'react';
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useReducedMotion } from 'motion/react';
import type { ProjectAnalysis } from '../../../logic/projectAnalysis';
import { ChartCard, Legend, WhenVisible } from './ChartCard';
import { TooltipBox } from './ChartTooltip';
import { ANIM, CHART, axisLine, tickStyle } from './theme';
import { cr, crTick } from '../format';

/**
 * Payback analysis: cumulative cash flow from the investment onwards.
 * Project (unlevered) starts at −CAPEX; the owner's line uses SHIPLOOP
 * financing and starts at −(upfront equity).
 */
export const CumulativeCashChart: React.FC<{ analysis: ProjectAnalysis; height?: number; id?: string }> = ({ analysis, height = 260, id }) => {
  const reduce = useReducedMotion();
  const L = analysis.options.lifetimeYears;
  const data = analysis.rows.map(r => ({ year: r.year, project: r.cumulativeProjectCr, owner: r.cumulativeOwnerCr }));
  const pb = analysis.paybackYears;
  const capex = -analysis.rows[0].projectCashCr;
  const ticks = Array.from({ length: L + 1 }, (_, i) => i).filter(i => L <= 12 || i % 2 === 0);

  return (
    <ChartCard
      id={id}
      title="Payback and cumulative cash flow"
      subtitle={`Running total from the investment (year 0) to year ${L}, ₹ crore.`}
      legend={<Legend items={[
        { label: 'Project — all retained savings vs full CAPEX', color: CHART.slot1, kind: 'line' },
        { label: 'Owner — with SHIPLOOP financing', color: CHART.slot2, kind: 'line' },
      ]} />}
      table={{
        caption: 'Cumulative project and owner cash flow by year',
        columns: ['Year', 'Project cumulative (₹ Cr)', 'Owner cumulative (₹ Cr)'],
        rows: data.map(d => [`Year ${d.year}`, d.project.toFixed(2), d.owner.toFixed(2)]),
      }}
      footer={
        <span>
          {pb !== null
            ? <>The investment of <strong className="text-fg font-medium">{cr(capex)}</strong> is recovered after <strong className="text-fg font-medium">{pb.toFixed(1)} years</strong>. </>
            : <>The investment of <strong className="text-fg font-medium">{cr(capex)}</strong> is <strong className="text-fg font-medium">not recovered</strong> within {L} years. </>}
          The owner's line starts at {cr(-analysis.rows[0].ownerCashCr)} because the lender funds {analysis.run.financedCr > 0 ? cr(analysis.run.financedCr) : 'none'} of the CAPEX.
        </span>
      }
    >
      <div style={{ height }}>
        <WhenVisible><ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 18, right: 16, bottom: 4, left: 4 }}>
            <CartesianGrid vertical={false} stroke={CHART.grid} />
            <XAxis dataKey="year" type="number" domain={[0, L]} ticks={ticks} tickFormatter={v => `Y${v}`} tick={tickStyle} axisLine={axisLine} tickLine={false} />
            <YAxis tick={tickStyle} tickFormatter={crTick} axisLine={false} tickLine={false} width={52} />
            <ReferenceLine y={0} stroke={CHART.axis} />
            <Tooltip
              cursor={{ stroke: CHART.axis, strokeWidth: 1 }}
              content={({ active, payload, label }: any) => active && payload?.length ? (
                <TooltipBox
                  title={`End of year ${label}`}
                  rows={[
                    { label: 'project cumulative', value: cr(payload.find((p: any) => p.dataKey === 'project')?.value ?? 0), color: CHART.slot1 },
                    { label: 'owner cumulative', value: cr(payload.find((p: any) => p.dataKey === 'owner')?.value ?? 0), color: CHART.slot2 },
                  ]}
                />
              ) : null}
            />
            <Line type="linear" dataKey="project" stroke={CHART.slot1} strokeWidth={2} dot={false}
              activeDot={{ r: 4, fill: CHART.slot1, stroke: CHART.surface, strokeWidth: 2 }}
              isAnimationActive={!reduce} animationDuration={ANIM.duration} animationEasing={ANIM.easing} />
            <Line type="linear" dataKey="owner" stroke={CHART.slot2} strokeWidth={2} dot={false}
              activeDot={{ r: 4, fill: CHART.slot2, stroke: CHART.surface, strokeWidth: 2 }}
              isAnimationActive={!reduce} animationDuration={ANIM.duration} animationEasing={ANIM.easing} />
            {pb !== null && pb <= L && (
              <ReferenceDot x={pb} y={0} r={5} fill={CHART.slot1} stroke={CHART.surface} strokeWidth={2}
                label={{ value: `Break-even ${pb.toFixed(1)} yrs`, position: 'top', fill: CHART.text, fontSize: 11, fontFamily: 'var(--font-sans)', offset: 10 }} />
            )}
          </LineChart>
        </ResponsiveContainer></WhenVisible>
      </div>
    </ChartCard>
  );
};
