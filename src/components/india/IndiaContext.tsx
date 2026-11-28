import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, X } from 'lucide-react';
import { POLICY_CONTEXT, PROTECTIONS, ROLES } from '../../data/indiaFinance';
import { DEMO_DATA } from '../../data/demoData';
import { IndianPortCluster } from '../../types';
import { SourceButton } from '../SourceButton';
import { StatusBadge, EASE } from '../ui/kit';

/** Policy context — compact, every item with status and source. */
export const PolicyContext: React.FC = () => (
  <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
    {POLICY_CONTEXT.map(p => (
      <div key={p.name} className="ui-card !p-4">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-[14.5px] font-semibold text-fg leading-snug">{p.name}</h4>
          <SourceButton evidenceId={p.sourceId} />
        </div>
        <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">{p.what}</p>
        <div className="mt-2.5"><StatusBadge kind={p.kind} label={p.label} /></div>
      </div>
    ))}
  </div>
);

/** “SHIPLOOP does not need to replace the bank” — who does what. */
export const RolesMatrix: React.FC = () => {
  const reduce = useReducedMotion();
  const [sel, setSel] = useState<string>('shiploop');
  const role = ROLES.find(r => r.key === sel) ?? ROLES[0];
  return (
    <div className="ui-card">
      <div className="max-w-3xl">
        <p className="font-display text-[clamp(1.2rem,1rem+0.8vw,1.6rem)] font-bold leading-snug text-fg">“SHIPLOOP does not need to replace the bank.”</p>
        <p className="mt-2 text-[14px] leading-relaxed text-fg-muted">Banks have capital but rarely the maritime performance data to underwrite fuel savings. SHIPLOOP’s proposed role is to organise that data and the contract workflow — so the bank provides capital, the verifier makes savings credible, the owner creates the opportunity and the technology creates the efficiency gain.</p>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div role="tablist" aria-label="Stakeholders" aria-orientation="vertical" className="grid gap-1.5 content-start">
          {ROLES.map((r, i) => (
            <button key={r.key} id={`role-tab-${i}`} role="tab" type="button" aria-selected={r.key === sel} aria-controls="role-panel" tabIndex={r.key === sel ? 0 : -1}
              onClick={() => setSel(r.key)}
              onKeyDown={e => {
                const n = e.key === 'ArrowDown' ? (i + 1) % ROLES.length : e.key === 'ArrowUp' ? (i - 1 + ROLES.length) % ROLES.length : -1;
                if (n >= 0) { e.preventDefault(); setSel(ROLES[n].key); document.getElementById(`role-tab-${n}`)?.focus(); }
              }}
              className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${r.key === sel ? 'border-accent bg-[rgb(34_211_238/0.07)]' : 'border-line hover:border-line-strong'}`}>
              <span className="text-[14px] font-semibold text-fg">{r.title}</span>
              <span className="text-[12px] text-fg-muted">{r.tag}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={role.key} id="role-panel" role="tabpanel" aria-labelledby={`role-tab-${ROLES.findIndex(r => r.key === sel)}`} initial={reduce ? false : { opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.22, ease: EASE }}
            className={`rounded-xl border p-4 ${role.key === 'shiploop' ? 'border-[rgb(34_211_238/0.45)] bg-[rgb(34_211_238/0.04)]' : 'border-line bg-ink-950/50'}`}>
            <div className="flex flex-wrap items-center gap-2"><h4 className="font-display text-[18px] font-bold text-fg">{role.title}</h4><StatusBadge kind={role.kind} label={role.kind === 'proposed' ? 'Proposed role' : role.kind === 'potential' ? 'Potential participant' : 'Established role'} /></div>
            <div className="mt-3 ui-label">Responsibilities</div>
            <ul className="mt-2 space-y-1.5">{role.does.map(d => <li key={d} className="flex gap-2 text-[14px] text-fg"><Check className="mt-0.5 w-4 h-4 shrink-0 text-positive" aria-hidden />{d}</li>)}</ul>
            <div className="mt-4 ui-label">Boundary</div>
            <p className="mt-1.5 flex gap-2 text-[13.5px] leading-relaxed text-fg-muted"><X className="mt-0.5 w-4 h-4 shrink-0 text-negative" aria-hidden />{role.doesNot}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

/** Proposed protections for a lender. */
export const LenderProtections: React.FC = () => (
  <div className="ui-card">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="ui-subtitle">What would protect the lender?</h3>
      <StatusBadge kind="proposed" label="Proposed controls · not adopted by any bank" />
    </div>
    <p className="mt-1.5 max-w-3xl text-[13.5px] text-fg-muted">Each control answers a known maritime risk. They are SHIPLOOP’s proposed covenant framework; no Indian bank has formally adopted or underwritten them.</p>
    <ol className="mt-4 grid gap-2.5 md:grid-cols-2 xl:grid-cols-4">
      {PROTECTIONS.map((p, i) => (
        <li key={p.title} className="rounded-lg border border-line p-3.5">
          <div className="flex items-center gap-2"><span className="font-mono text-[11.5px] text-fg-subtle">{String(i + 1).padStart(2, '0')}</span><span className="text-[14px] font-semibold text-fg">{p.title}</span></div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">{p.body}</p>
          <p className="mt-2 text-[12.5px] text-fg"><span className="text-accent font-semibold">Why it helps:</span> {p.why}</p>
        </li>
      ))}
    </ol>
  </div>
);

/** Port clusters — stylised map; figures are illustrative estimates. */
export const PortClusters: React.FC = () => {
  const ports = DEMO_DATA.indianPorts as IndianPortCluster[];
  const [sel, setSel] = useState(ports[0].id);
  const port = ports.find(p => p.id === sel) ?? ports[0];
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] items-start">
      <div className="ui-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="ui-card-title">Peninsular port clusters</h3>
          <span className="flex items-center gap-1.5 text-[12.5px] text-fg-muted">11,098 km coastline <SourceButton evidenceId="INDIA-COAST" /></span>
        </div>
        <div className="relative mt-3 aspect-square max-h-[420px] mx-auto">
          <svg viewBox="0 0 400 400" className="absolute inset-0 w-full h-full" aria-hidden>
            <path d="M52 108 C70 102 88 112 92 124 C80 132 70 142 76 152 C90 158 98 170 100 190 C104 214 110 238 118 262 C124 284 132 306 142 326 C150 342 158 348 166 336 C176 312 186 290 194 268 C204 248 220 232 238 214 C254 198 268 184 282 170 C292 160 304 156 316 148 C326 120 312 96 286 88 C240 74 190 70 140 76 C108 80 76 92 52 108 Z" fill="#0e1b31" stroke="rgb(148 163 184 / 0.35)" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
          <div role="radiogroup" aria-label="Port clusters">
            {ports.map(p => {
              const on = p.id === sel;
              return (
                <button key={p.id} type="button" role="radio" aria-checked={on} onClick={() => setSel(p.id)} className="absolute -translate-x-1/2 -translate-y-1/2 group" style={{ left: `${p.coordinates.x}%`, top: `${p.coordinates.y}%` }}>
                  <span className={`block w-3.5 h-3.5 rounded-full border-2 transition-transform ${on ? 'bg-accent border-white scale-125' : 'bg-ink-950 border-accent group-hover:scale-110'}`} />
                  <span className={`absolute ${p.coordinates.x > 52 ? 'right-5' : 'left-5'} top-1/2 -translate-y-1/2 whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] sm:text-[11.5px] ${on ? 'bg-accent text-ink-950 font-semibold' : 'bg-ink-900 text-fg-muted border border-line'}`}>{p.name.split('/')[0].split('(')[0].trim()}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="ui-card">
        <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="font-display text-[17px] font-bold text-fg">{port.name}</h4><StatusBadge kind="illustrative" label="Illustrative estimates" /></div>
        <p className="mt-1 text-[13px] text-fg-muted">{port.region}</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-line p-3"><div className="ui-label">Annual vessel calls (est.)</div><div className="ui-figure mt-1 text-[20px]">{port.annualVesselCalls.toLocaleString('en-IN')}</div></div>
          <div className="rounded-lg border border-line p-3"><div className="ui-label">Retrofit pool (est.)</div><div className="ui-figure mt-1 text-[20px]">₹{port.potentialRetrofitMarketSizeINRCr} <span className="ui-unit">Cr</span></div></div>
        </div>
        <p className="mt-3 text-[14px] leading-relaxed text-fg">{port.strategicFocus}</p>
        <p className="mt-3 text-[12.5px] text-fg-muted">Port figures are planning estimates for this prototype, not official statistics; use port-authority traffic data for any real assessment.</p>
      </div>
    </div>
  );
};
