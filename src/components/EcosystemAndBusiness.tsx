import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Building2, DollarSign, Network, Ship, ShieldAlert, ShieldCheck, Users, Wrench } from 'lucide-react';
import { SourceButton } from './SourceButton';
import { radioKeyDown } from './calculator/radioKeys';
import { SectionShell, StatusBadge, SubHeading, EASE } from './ui/kit';

interface EcosystemNode {
  id: string;
  label: string;
  role: string;
  valueProp: string;
  incentive: string;
  Icon: React.ElementType;
  evidenceId?: string;
  angle: number; // position around the hub, degrees
}

const NODES: EcosystemNode[] = [
  { id: 'shipowner', label: 'Shipowner', role: 'Asset owner & commercial operator', Icon: Ship, angle: -90,
    valueProp: 'With the model’s default 100% financing, no upfront CAPEX: fuel savings repay the retrofit and can improve the ship’s CII rating without new balance-sheet borrowing.',
    incentive: 'Keeps the savings left after debt service during the loan, and all of its savings once the loan is repaid (unless a profit-sharing period is agreed).' },
  { id: 'bank', label: 'Financing bank', role: 'Green debt provider / SPV investor', Icon: Building2, angle: -30, evidenceId: 'FIN-003',
    valueProp: 'A repayment stream backed by measured, independently verified savings data, with a debt service reserve as a buffer.',
    incentive: 'Deploys green capital at risk-adjusted returns; coverage is tracked transparently (base case 1.01× — see the calculator and stress test).' },
  { id: 'tech', label: 'Technology provider (OEM)', role: 'Equipment manufacturer', Icon: Wrench, angle: 30, evidenceId: 'TECH-001',
    valueProp: 'Removes customer sales friction by pairing equipment with pay-as-you-save financing at the point of sale.',
    incentive: 'Faster commercial adoption of air lubrication, rotor sails, propeller boss cap fins and advanced coatings.' },
  { id: 'charterer', label: 'Charterer', role: 'Cargo owner / commercial shipper', Icon: Users, angle: 90, evidenceId: 'CHARTER-001',
    valueProp: 'A green gain-sharing clause can give a direct discount on fuel bills and lower scope-3 emissions.',
    incentive: 'Access to more efficient tonnage at competitive charter rates.' },
  { id: 'verifier', label: 'Verifier / class society', role: 'Independent maritime verifier (e.g. IRClass, DNV)', Icon: ShieldCheck, angle: 150, evidenceId: 'VERIFICATION-002',
    valueProp: 'Audits the normalised speed-power method (e.g. ISO 19030) and issues independent verification statements.',
    incentive: 'Extends assurance services across decarbonising fleets.' },
  { id: 'insurer', label: 'Insurer / risk partner', role: 'Underwriting & loss-reserve partner (proposed role)', Icon: ShieldAlert, angle: 210,
    valueProp: 'Could underwrite equipment-performance warranties and operational-interruption risk.',
    incentive: 'Specialty marine premiums priced with better performance data.' },
];

const REVENUE = [
  { name: 'Financing origination fee', rate: '1.0% – 1.5%', type: 'Upfront fee on arranged debt', desc: 'Charged on the debt volume arranged when the retrofit financing closes.' },
  { name: 'Verification & data fee', rate: '2.0% – 4.0%', type: 'Recurring share of savings', desc: 'An annual fee from verified gross fuel savings for running the measurement workflow.' },
  { name: 'Performance monitoring SaaS', rate: '₹1.5L / mo', type: 'Platform subscription', desc: 'Automated ISO 19030-style performance diagnostics and CII reporting.' },
  { name: 'Technology marketplace fee', rate: '2.0% – 3.0%', type: 'OEM referral commission', desc: 'Referral commission from equipment makers for qualified vessel pipelines.' },
];

/**
 * Chapter 11 — everyone who wins, and how SHIPLOOP could earn. All revenue
 * lines are proposals for a prototype business model.
 */
export const EcosystemAndBusiness: React.FC = () => {
  const reduce = useReducedMotion();
  const [sel, setSel] = useState('shipowner');
  const node = NODES.find(n => n.id === sel) ?? NODES[0];
  const R = 36; // % radius of the node ring

  return (
    <SectionShell
      id="ecosystem"
      eyebrow={<><Network className="w-3.5 h-3.5" aria-hidden /> Who’s involved</>}
      title="The SHIPLOOP ecosystem map"
      lede="SHIPLOOP is proposed as the coordination and data layer that lines up incentives across finance, engineering and operations. Money moves between the parties under their own contracts — SHIPLOOP is not a bank, a verifier or a technology maker."
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] items-center">
        {/* Hub diagram */}
        <div className="relative mx-auto w-full max-w-[540px] aspect-square">
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" aria-hidden>
            <circle cx="50" cy="50" r={R} fill="none" stroke="rgb(148 163 184 / 0.14)" strokeDasharray="1 2" />
            {NODES.map(n => {
              const a = (n.angle * Math.PI) / 180;
              const x = 50 + R * Math.cos(a), y = 50 + R * Math.sin(a);
              const on = n.id === sel;
              return <line key={n.id} x1="50" y1="50" x2={x} y2={y} className={`flow-line ${on ? 'is-live' : ''}`} />;
            })}
          </svg>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center w-[30%] aspect-square rounded-full border border-[rgb(34_211_238/0.45)] bg-ink-900 text-center">
            <svg viewBox="0 0 28 28" className="w-7 h-7" aria-hidden><rect x="7" y="7" width="14" height="14" rx="1.5" transform="rotate(45 14 14)" fill="none" stroke="#22d3ee" strokeWidth="1.5" /><rect x="11" y="11" width="6" height="6" rx="1" fill="#22d3ee" /></svg>
            <span className="mt-1 font-display text-[13px] font-extrabold tracking-[0.1em] text-fg">SHIP<span className="text-accent">LOOP</span></span>
            <span className="text-[10.5px] text-fg-muted px-2 leading-tight">coordination &amp; data layer</span>
          </div>
          <div role="radiogroup" aria-label="Stakeholders">
            {NODES.map(n => {
              const a = (n.angle * Math.PI) / 180;
              const on = n.id === sel;
              return (
                <button
                  key={n.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setSel(n.id)}
                  onKeyDown={e => radioKeyDown(e, NODES.map(x => x.id), sel, setSel)}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 w-[25%] rounded-xl border px-1.5 py-2 text-center transition-colors ${on ? 'border-accent bg-[rgb(34_211_238/0.1)]' : 'border-line bg-ink-900 hover:border-line-strong'}`}
                  style={{ left: `${50 + R * Math.cos(a)}%`, top: `${50 + R * Math.sin(a)}%` }}
                >
                  <n.Icon className={`w-4 h-4 ${on ? 'text-accent' : 'text-fg-muted'}`} aria-hidden />
                  <span className="text-[11.5px] sm:text-[12.5px] font-semibold leading-tight text-fg">{n.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detail */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={node.id} initial={reduce ? false : { opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -8 }} transition={{ duration: 0.25, ease: EASE }} className="ui-card">
            <div className="flex items-center justify-between gap-2">
              <div className="ui-label">Stakeholder detail</div>
              {node.evidenceId && <SourceButton evidenceId={node.evidenceId} />}
            </div>
            <div className="mt-1 flex items-center gap-2.5">
              <node.Icon className="w-5 h-5 text-accent" aria-hidden />
              <h3 className="ui-subtitle">{node.label}</h3>
            </div>
            <dl className="mt-4 space-y-3 text-[14px] leading-relaxed">
              <div><dt className="ui-label">Core function</dt><dd className="mt-1 text-fg">{node.role}</dd></div>
              <div><dt className="ui-label text-positive">Value proposition</dt><dd className="mt-1 text-fg">{node.valueProp}</dd></div>
              <div><dt className="ui-label text-warning">Financial incentive</dt><dd className="mt-1 text-fg-muted">{node.incentive}</dd></div>
            </dl>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Business model */}
      <div className="mt-14">
        <SubHeading
          eyebrow={<span className="inline-flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5" aria-hidden /> Unit economics</span>}
          title="Monetization architecture"
          lede="A proposed fee structure combining financing origination, a share of verified savings for the measurement workflow, and a monitoring subscription. None of these fees are charged today."
        />
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {REVENUE.map((rv, i) => (
            <motion.div key={rv.name} initial={reduce ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, ease: EASE, delay: i * 0.06 }} className="ui-card flex flex-col">
              <StatusBadge kind="proposed" label="Proposed" className="self-start" />
              <div className="ui-figure mt-3 text-[24px]">{rv.rate}</div>
              <div className="mt-1 text-[14.5px] font-semibold text-fg">{rv.name}</div>
              <div className="text-[12.5px] text-fg-subtle">{rv.type}</div>
              <p className="mt-2 text-[13px] leading-relaxed text-fg-muted">{rv.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </SectionShell>
  );
};
