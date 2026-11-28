import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, CircleDashed } from 'lucide-react';
import { COMPARISON_DIMENSIONS, SHIPLOOP_ADDITION_LAYERS } from '../../data/feetData';
import { StatusBadge, SubHeading, EASE } from '../ui/kit';

const EXISTS = ['Technology exists', 'Savings exist', 'A financing model exists'];
const OBSTACLES = [
  { n: '01', title: 'Capital access', body: 'Lenders lack standard ways to underwrite savings from ship performance data.' },
  { n: '02', title: 'Savings verification', body: 'Sensor data and noon reports rarely connect to a lender’s repayment account.' },
  { n: '03', title: 'Contract structure', body: 'The split incentive between owners and charterers is often unresolved.' },
  { n: '04', title: 'Market deployment', body: 'No localised execution yet in emerging hubs such as India.' },
];

const sentence = (t: string) => t.charAt(0) + t.slice(1).toLowerCase().replace(/\bshiploop\b/g, 'SHIPLOOP');

/** Why FEET isn't everywhere yet, how SHIPLOOP builds on it, and the five layers it adds. */
export const FeetVsShiploop: React.FC = () => {
  const reduce = useReducedMotion();
  const [dim, setDim] = useState(0);
  const [layer, setLayer] = useState(0);
  const d = COMPARISON_DIMENSIONS[dim];
  const L = SHIPLOOP_ADDITION_LAYERS[layer];

  return (
    <div className="space-y-12">
      {/* The bottleneck */}
      <div>
        <SubHeading eyebrow="The structural bottleneck" title="If the mechanism works, why isn’t it everywhere?" lede="The pieces exist. What is missing is the layer that connects them for lenders, owners and charterers in a given market." />
        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div className="ui-card">
            <div className="ui-label text-positive">Already in place</div>
            <ul className="mt-3 space-y-2.5">
              {EXISTS.map(e => <li key={e} className="flex items-center gap-2.5 text-[14.5px] text-fg"><CheckCircle2 className="w-4 h-4 text-positive shrink-0" aria-hidden />{e}</li>)}
            </ul>
            <p className="mt-4 text-[12.5px] text-fg-muted">FEET is the foundational proof — <StatusBadge kind="confirmed" label="Real-world" /></p>
          </div>
          <div className="ui-card">
            <div className="ui-label text-warning">Still fragmented</div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {OBSTACLES.map(o => (
                <div key={o.n} className="rounded-lg border border-line p-3.5">
                  <div className="flex items-center gap-2"><CircleDashed className="w-4 h-4 text-warning" aria-hidden /><span className="text-[13.5px] font-semibold text-fg">{o.n} · {o.title}</span></div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-fg-muted">{o.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[12.5px] text-fg-muted">SHIPLOOP is a proposed deployment layer that builds on FEET’s logic — <StatusBadge kind="proposed" label="Proposed" /></p>
          </div>
        </div>
      </div>

      {/* Comparison explorer */}
      <div>
        <SubHeading eyebrow="Same mechanism. Different financial rails." title="FEET benchmark vs SHIPLOOP proposal" lede="“The mechanism travels. The financial rails change.” Select a dimension to compare what FEET does today with what SHIPLOOP proposes for India." />
        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <div role="tablist" aria-label="Comparison dimensions" aria-orientation="vertical" className="grid gap-1.5 content-start">
            {COMPARISON_DIMENSIONS.map((c, i) => (
              <button key={c.id} id={`cmp-tab-${i}`} role="tab" type="button" aria-selected={i === dim} aria-controls="cmp-panel" tabIndex={i === dim ? 0 : -1}
                onClick={() => setDim(i)}
                onKeyDown={e => {
                  const n = e.key === 'ArrowDown' ? (i + 1) % COMPARISON_DIMENSIONS.length : e.key === 'ArrowUp' ? (i - 1 + COMPARISON_DIMENSIONS.length) % COMPARISON_DIMENSIONS.length : -1;
                  if (n >= 0) { e.preventDefault(); setDim(n); document.getElementById(`cmp-tab-${n}`)?.focus(); }
                }}
                className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${i === dim ? 'border-accent bg-[rgb(34_211_238/0.07)]' : 'border-line hover:border-line-strong'}`}>
                <span className="font-mono text-[11.5px] text-fg-subtle w-5">{c.number}</span>
                <span className={`text-[13.5px] font-medium ${i === dim ? 'text-fg' : 'text-fg-muted'}`}>{sentence(c.title)}</span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={d.id} id="cmp-panel" role="tabpanel" aria-labelledby={`cmp-tab-${dim}`} initial={reduce ? false : { opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.22, ease: EASE }}
              className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start">
              <div className="ui-card">
                <div className="flex items-center justify-between gap-2"><span className="ui-label">FEET · real-world benchmark</span><StatusBadge kind={d.feet.status === 'VERIFIED' ? 'confirmed' : 'illustrative'} label={d.feet.status === 'VERIFIED' ? 'Confirmed' : 'Context'} /></div>
                <h4 className="mt-2 font-display text-[16.5px] font-bold text-fg">{d.feet.title}</h4>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-fg-muted">{d.feet.description}</p>
              </div>
              <div className="hidden md:flex flex-col items-center justify-center gap-1 text-accent">
                <ArrowRight className="w-5 h-5" aria-hidden />
                <span className="text-[11px] font-semibold tracking-wide">{d.shiploop.verb.toLowerCase()}</span>
              </div>
              <div className="ui-card is-active">
                <div className="flex items-center justify-between gap-2"><span className="ui-label">SHIPLOOP · India proposal</span><StatusBadge kind="proposed" label="Proposed" /></div>
                <h4 className="mt-2 font-display text-[16.5px] font-bold text-fg">{d.shiploop.title}</h4>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-fg-muted">{d.shiploop.description}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Deployment context — the two rails */}
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="ui-card">
            <div className="flex items-center justify-between gap-2"><h4 className="ui-card-title">FEET deployment context</h4><StatusBadge kind="confirmed" label="Real-world" /></div>
            <ul className="mt-3 ui-bullets">
              <li><strong className="text-fg">Fund:</strong> commitments of up to US$35M; target US$500M by 2030 (~200 ships).</li>
              <li><strong className="text-fg">Capital:</strong> catalytic equity (GCMD), equity (Development Bank of Japan), senior debt (DBS Bank, ING).</li>
              <li><strong className="text-fg">Structure:</strong> equipment lease kept separate from the ship mortgage.</li>
              <li><strong className="text-fg">Arena:</strong> international deep-sea trade; first projects with Eastern Pacific Shipping.</li>
            </ul>
          </div>
          <div className="ui-card">
            <div className="flex items-center justify-between gap-2"><h4 className="ui-card-title">SHIPLOOP India deployment</h4><StatusBadge kind="proposed" label="Proposed" /></div>
            <ul className="mt-3 ui-bullets">
              <li><strong className="text-fg">Lenders:</strong> Indian banks and the maritime NBFC SMFCL as potential channels — none approached or committed.</li>
              <li><strong className="text-fg">Green-finance channels:</strong> bank green deposits, the Maritime Development Fund — eligibility requires confirmation.</li>
              <li><strong className="text-fg">Policy alignment:</strong> Maritime India Vision 2030, Harit Sagar, the draft National Green Shipping Policy.</li>
              <li><strong className="text-fg">Yards, ports &amp; verification:</strong> e.g. Cochin Shipyard and major ports; savings verified by an independent party such as IRClass — as a concept, not an agreement.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* The SHIPLOOP addition */}
      <div>
        <SubHeading eyebrow="The SHIPLOOP addition" title="Five layers SHIPLOOP proposes to add" lede="What SHIPLOOP would build around FEET’s proven core to make it work for Indian owners and lenders." />
        <div className="mt-5 ui-card">
          <div role="tablist" aria-label="SHIPLOOP layers" className="flex flex-wrap gap-1.5">
            {SHIPLOOP_ADDITION_LAYERS.map((l, i) => (
              <button key={l.number} id={`layer-tab-${i}`} role="tab" type="button" aria-selected={i === layer} aria-controls="layer-panel" tabIndex={i === layer ? 0 : -1} onClick={() => setLayer(i)}
                onKeyDown={e => {
                  const n = e.key === 'ArrowRight' ? (i + 1) % SHIPLOOP_ADDITION_LAYERS.length : e.key === 'ArrowLeft' ? (i - 1 + SHIPLOOP_ADDITION_LAYERS.length) % SHIPLOOP_ADDITION_LAYERS.length : -1;
                  if (n >= 0) { e.preventDefault(); setLayer(n); document.getElementById(`layer-tab-${n}`)?.focus(); }
                }}
                className={`calc-jump ${i === layer ? '!border-accent !text-fg bg-[rgb(34_211_238/0.08)]' : ''}`}>
                {l.number} · {sentence(l.title)}
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={L.number} id="layer-panel" role="tabpanel" aria-labelledby={`layer-tab-${layer}`} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.22, ease: EASE }}
              className="mt-5 grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
              <div>
                <h4 className="font-display text-[18px] font-bold text-fg">{L.headline.charAt(0).toUpperCase() + L.headline.slice(1)}</h4>
                <p className="mt-2 text-[14px] leading-relaxed text-fg-muted">{L.description}</p>
                <div className="mt-3"><StatusBadge kind={L.badge.includes('INTERACTIVE') || L.badge.includes('LAB') ? 'model' : 'proposed'} label={L.badge.includes('INTERACTIVE') || L.badge.includes('LAB') ? 'Built into this prototype' : 'Proposed'} /></div>
              </div>
              <div className="rounded-lg border border-line p-4">
                <div className="ui-label">Deliverables</div>
                <ul className="mt-2 ui-bullets">{L.deliverables.map(x => <li key={x}>{x}</li>)}</ul>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
