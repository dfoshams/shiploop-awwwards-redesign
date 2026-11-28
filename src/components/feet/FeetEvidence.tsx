import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { SourceButton } from '../SourceButton';
import { StatusBadge, EASE } from '../ui/kit';

/** Pilot evidence (Pacific Sentinel) and the adoption gap — two compact visuals. */
export const FeetEvidence: React.FC = () => {
  const reduce = useReducedMotion();
  const scale = (v: number) => (v / 12) * 100; // axis 0–12%
  const adopters = 270, fleet = 60000;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="ui-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="ui-card-title flex items-center gap-2">Measured saving on a real ship <SourceButton evidenceId="FEET-PILOT-001" /></h4>
          <StatusBadge kind="confirmed" label="Pilot data" />
        </div>
        <p className="mt-1 text-[13px] text-fg-muted">Suction sails on the product tanker Pacific Sentinel — mean shaft-power saving over a four-month on/off trial (GCMD &amp; Eastern Pacific Shipping).</p>
        <div className="mt-6 relative h-14" role="img" aria-label="Mean power saving 7.2 percent, 95 percent confidence interval 6.2 to 8.2 percent">
          <div className="absolute inset-x-0 top-6 h-2 rounded-full bg-white/[0.06]" />
          <motion.div className="absolute top-6 h-2 rounded-full bg-[rgb(52_211_153/0.35)]" initial={reduce ? false : { width: 0 }} whileInView={{ width: `${scale(8.2) - scale(6.2)}%` }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE }} style={{ left: `${scale(6.2)}%` }} />
          <motion.div className="absolute top-[18px] w-[3px] h-5 rounded bg-positive" initial={reduce ? false : { opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.5 }} style={{ left: `calc(${scale(7.2)}% - 1px)` }} />
          <div className="absolute -top-1 text-[12px] font-semibold text-positive" style={{ left: `${scale(7.2)}%`, transform: 'translateX(-50%)' }}>7.2%</div>
          <div className="absolute top-10 inset-x-0 flex justify-between text-[11.5px] text-fg-subtle font-mono"><span>0%</span><span>4%</span><span>8%</span><span>12%</span></div>
        </div>
        <p className="mt-3 text-[12.5px] leading-relaxed text-fg-muted">95% confidence interval 6.2%–8.2%. Savings varied with wind direction and turned negative in near-headwinds — a power figure for one ship and one technology, not a universal rate.</p>
      </div>

      <div className="ui-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="ui-card-title flex items-center gap-2">The adoption gap <SourceButton evidenceId="MARKET-003" /></h4>
          <StatusBadge kind="illustrative" label="Compiled estimate" />
        </div>
        <p className="mt-1 text-[13px] text-fg-muted">Ships using wind-assisted propulsion or air lubrication, against the world fleet.</p>
        <div className="mt-5 grid grid-cols-[repeat(50,minmax(0,1fr))] gap-[3px]" role="img" aria-label="About 270 of roughly 60,000 ships, under 0.5 percent">
          {Array.from({ length: 200 }, (_, i) => (
            <span key={i} className={`aspect-square rounded-[1.5px] ${i === 0 ? 'bg-accent' : 'bg-white/[0.08]'}`} />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-[13px] text-fg-muted"><span className="inline-block w-2.5 h-2.5 rounded-[2px] bg-accent mr-1.5 align-middle" />≈ {adopters} adopters</span>
          <span className="ui-figure text-[15px]">{((adopters / fleet) * 100).toFixed(2)}%</span>
          <span className="text-[13px] text-fg-muted">of ~{fleet.toLocaleString('en-IN')} ships</span>
        </div>
        <p className="mt-2 text-[12.5px] text-fg-muted">Each square ≈ 300 ships; one square is lit. About 116 ships use wind-assist (IWSA, 2026) and 160+ air lubrication (Silverstream, 2026). The bottleneck is financing and deployment, not technology.</p>
      </div>
    </div>
  );
};
