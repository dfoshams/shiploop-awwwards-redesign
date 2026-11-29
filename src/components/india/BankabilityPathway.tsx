import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { SimulationParams } from '../../types';
import { calculateSimulation } from '../../logic/financialModel';
import { DEFAULT_ANALYSIS, SCENARIO_LABEL, analyseProject, analyseSensitivity } from '../../logic/projectAnalysis';
import { DEMO_DATA } from '../../data/demoData';
import { BANKABILITY_STAGES, FINANCING_PATHWAYS, ModelKey, WHO_LABEL } from '../../data/indiaFinance';
import { coverageBand } from '../calculator/FinancingComparison';
import { cr, int, pct, ratio, years } from '../calculator/format';
import { StageRail, StatusBadge, useAutoAdvance, EASE } from '../ui/kit';

/** Illustrative Indian deployment profiles (from the earlier India scenario), run through the same model. */
const PROFILES = [
  { id: 'calculator', label: 'Your calculator vessel', route: 'Inputs from the retrofit calculator', tech: 'As set in the calculator' },
  { id: 'bulk', label: 'Panamax bulk carrier · coastal coal / ore', route: 'Paradip / Dhamra → Ennore / Tuticorin coastal loop', tech: 'Flettner rotor sails (4 medium rotors)',
    p: { annualFuelConsumption: DEMO_DATA.defaultSimulationParams.annualFuelConsumption, retrofitCostINR: DEMO_DATA.activePanamaxModel.retrofitCapexINR, efficiencyImprovementPercent: DEMO_DATA.activePanamaxModel.fuelEfficiencyImprovementPercent, fuelPricePerTonneINR: DEMO_DATA.activePanamaxModel.vlsfoPricePerTonneINR } },
  { id: 'tanker', label: 'Aframax crude tanker · west-coast import', route: 'Persian Gulf → Vadinar / Sikka / Kochi refineries', tech: 'Wake duct + silicone foul-release coating',
    p: { annualFuelConsumption: 14500, retrofitCostINR: 14.5, efficiencyImprovementPercent: 16.5, fuelPricePerTonneINR: 52000 } },
  { id: 'feeder', label: 'Sub-Panamax feeder container · peninsular shuttle', route: 'Colombo / Mundra → JNPA / Kochi feeder', tech: 'Rotor-sail wind-assist',
    p: { annualFuelConsumption: 8200, retrofitCostINR: 8.0, efficiencyImprovementPercent: 14.0, fuelPricePerTonneINR: 54000 } },
] as const;

const CHARTER_LABEL: Record<string, string> = { VOYAGE: 'Voyage charter', TIME_CHARTER: 'Time charter', BAREBOAT: 'Bareboat charter', COA: 'Contract of affreightment' };
const FEE = 0.04; // SHIPLOOP's proposed verification & data fee, upper end (chapter 11)

/**
 * Chapter 10 — the pathway from a shipowner’s retrofit idea to a potential
 * financing decision in India. Every figure is computed live from the model.
 */
export const BankabilityPathway: React.FC<{ params: SimulationParams; onExplorePathway: (key: string) => void }> = ({ params, onExplorePathway }) => {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [profileId, setProfileId] = useState<(typeof PROFILES)[number]['id']>('calculator');
  const auto = useAutoAdvance(BANKABILITY_STAGES.length, stage, setStage, 6500);

  const profile = PROFILES.find(p => p.id === profileId)!;
  const p: SimulationParams = useMemo(
    () => ('p' in profile ? { ...params, ...profile.p, operatingDays: 300, financingPercentage: 100, financingDurationYears: 6 } : params),
    [params, profile],
  );
  const res = useMemo(() => calculateSimulation(p), [p]);
  const a = useMemo(() => analyseProject(p, DEFAULT_ANALYSIS), [p]);
  const sens = useMemo(() => analyseSensitivity(p, DEFAULT_ANALYSIS), [p]);
  const band = coverageBand(a.run.dscr);
  const feeCover = a.run.annualRepaymentCr > 0 ? (a.run.availableSavingsCr - FEE * a.run.grossSavingsCr) / a.run.annualRepaymentCr : 0;
  const top = sens.rows[0];

  const model: Record<ModelKey, React.ReactNode> = {
    capex: cr(p.retrofitCostINR),
    fuel: `${int(p.annualFuelConsumption)} t / yr · ${p.operatingDays} days`,
    days: `${p.operatingDays} days`,
    saving: pct(p.efficiencyImprovementPercent),
    fuelSaved: `${int(a.run.fuelSavedTonnes)} t / yr ≈ ${cr(a.run.grossSavingsCr)} / yr`,
    price: `₹${int(p.fuelPricePerTonneINR)}/t · ${SCENARIO_LABEL[p.scenario]} scenario`,
    payback: years(a.paybackYears),
    sensitivity: top ? `${top.driver} ±20% → ${cr(top.lowValue)} to ${cr(top.highValue)} (10-yr owner cash)` : '—',
    dscr: <span style={{ color: band.color }}>{ratio(a.run.dscr)} · {band.label.toLowerCase()}</span>,
    surplus: `${cr(res.ownerBaseTermAnnualSurplusINR)} / yr`,
    fee: `${ratio(Math.max(0, feeCover))} with a ${FEE * 100}% fee`,
    charter: `${CHARTER_LABEL[p.charterType]}${p.charterType === 'TIME_CHARTER' || p.charterType === 'BAREBOAT' ? ` · charterer keeps ${p.chartererSavingsSharePercent}%` : ''}`,
    repayment: `${cr(a.run.annualRepaymentCr)} / yr for ${p.financingDurationYears} yrs`,
  };

  const s = BANKABILITY_STAGES[stage];

  return (
    <div ref={auto.ref} {...auto.hoverProps} className="ui-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h3 className="ui-subtitle">From a retrofit idea to a financing decision</h3>
          <p className="mt-1 text-[13.5px] text-fg-muted">Eight steps a project would pass through in India, from the vessel owner to repayment. Figures update from the model for the vessel you pick.</p>
        </div>
        <div className="flex w-full sm:w-auto items-center gap-2">
          <label className="text-[12.5px] text-fg-muted shrink-0" htmlFor="india-profile">Vessel</label>
          <div className="calc-select flex-1 min-w-0 sm:flex-none">
            <select id="india-profile" value={profileId} onChange={e => setProfileId(e.target.value as typeof profileId)}>
              {PROFILES.map(pr => <option key={pr.id} value={pr.id}>{pr.label}</option>)}
            </select>
          </div>
          {!reduce && (
            <button type="button" onClick={() => (auto.held ? auto.resume() : auto.hold())} className="calc-btn-secondary !h-8 !px-2.5" aria-label={auto.held ? 'Resume auto-play' : 'Pause auto-play'}>
              {auto.held ? <Play className="w-3.5 h-3.5" aria-hidden /> : <Pause className="w-3.5 h-3.5" aria-hidden />}
            </button>
          )}
        </div>
      </div>
      {'p' in profile && (
        <p className="mt-2 text-[12.5px] text-fg-muted">
          <StatusBadge kind="illustrative" label="Illustrative profile" /> <span className="ml-1.5">{profile.route} · {profile.tech}. 300 sailing days, 100% financed over 6 years; other settings from the calculator.</span>
        </p>
      )}

      <div className="mt-5">
        <StageRail stages={BANKABILITY_STAGES.map(b => ({ key: b.key, label: b.label }))} active={stage} onSelect={i => { auto.hold(); setStage(i); }} idPrefix="bank" ariaLabel="Bankability stages" playing={auto.playing} />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={s.key} id="bank-panel" role="tabpanel" aria-labelledby={`bank-tab-${stage}`}
          initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.25, ease: EASE }}
          className="mt-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-display text-[19px] font-bold text-fg">Stage {stage + 1} · {s.title}</h4>
            <span className="text-[12.5px] text-fg-muted">{s.label}</span>
          </div>
          <p className="mt-1.5 max-w-3xl text-[14.5px] leading-relaxed text-fg-muted">{s.intro}</p>

          <ul className="mt-4 grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
            {s.items.map((it, i) => (
              <motion.li key={it.label} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i, duration: 0.3, ease: EASE }}
                className="rounded-lg border border-line bg-ink-950/50 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[14px] font-semibold text-fg">{it.label}</span>
                  {s.key === 'pathways' && (
                    <button type="button" onClick={() => onExplorePathway(FINANCING_PATHWAYS[i]?.key)} className="shrink-0 inline-flex items-center gap-1 text-[12px] text-accent hover:underline">
                      Explore <ArrowRight className="w-3 h-3" aria-hidden />
                    </button>
                  )}
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">{it.detail}</p>
                {it.model && <div className="mt-2 ui-figure text-[13.5px] text-accent">{model[it.model]}</div>}
                <div className="mt-2 flex flex-wrap gap-1">
                  {it.who.map(w => <span key={w} className={`inline-flex h-5 items-center rounded px-1.5 text-[11px] font-medium ${w === 'shiploop' ? 'bg-[rgb(34_211_238/0.1)] text-accent' : 'bg-white/[0.05] text-fg-muted'}`}>{WHO_LABEL[w]}</span>)}
                </div>
              </motion.li>
            ))}
          </ul>

          {stage === 4 && <MoneyFlow reduce={!!reduce} steps={[
            ['Retrofit financing', cr(p.retrofitCostINR)],
            ['Installed at drydock', profile.tech],
            ['Fuel saved', `${int(a.run.fuelSavedTonnes)} t / yr`],
            ['Savings', `${cr(a.run.grossSavingsCr)} / yr`],
            ['Independently verified', 'Verification statement'],
            ['Repayment to lender', `${cr(a.run.annualRepaymentCr)} / yr`],
            ['Owner keeps (after loan)', `${cr(a.run.availableSavingsCr)} / yr`],
          ]} />}

          <div className="mt-4 grid gap-3 md:grid-cols-3 text-[13px]">
            <div className="rounded-lg border border-line p-3"><div className="ui-label">Output of this stage</div><p className="mt-1 text-fg">{s.output}</p></div>
            <div className="rounded-lg border border-line p-3"><div className="ui-label">What a lender asks</div><p className="mt-1 text-fg">{s.lenderAsks}</p></div>
            <div className="rounded-lg border border-[rgb(245_181_68/0.35)] p-3"><div className="ui-label text-warning">Limitation</div><p className="mt-1 text-fg-muted">{s.limits}</p></div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

const MoneyFlow: React.FC<{ steps: [string, string][]; reduce: boolean }> = ({ steps, reduce }) => (
  <div className="mt-4 rounded-lg border border-line bg-ink-950/50 p-3.5 overflow-x-auto">
    <div className="ui-label">Money &amp; data flow · illustrative, from the model</div>
    <ol className="mt-3 flex min-w-[760px] items-stretch gap-0">
      {steps.map(([k, v], i) => (
        <li key={k} className="relative flex-1">
          <motion.div initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i, duration: 0.3 }} className="mx-1 h-full rounded-md border border-line px-2.5 py-2">
            <div className="font-mono text-[10.5px] text-fg-subtle">{String(i + 1).padStart(2, '0')}</div>
            <div className="text-[12.5px] font-semibold text-fg leading-snug">{k}</div>
            <div className="mt-0.5 ui-figure text-[12px] text-accent">{v}</div>
          </motion.div>
          {i < steps.length - 1 && <span className="flow-connector !right-[-6px]" aria-hidden />}
        </li>
      ))}
    </ol>
  </div>
);
