import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDownToLine, ArrowUpFromLine, Pause, Play } from 'lucide-react';
import { DEPLOY_PHASES, ROLLOUT, WHO_LABEL } from '../../data/indiaFinance';
import { StageRail, StatusBadge, SubHeading, useAutoAdvance, EASE } from '../ui/kit';

/**
 * How SHIPLOOP could move from a first vessel assessment to financing and
 * monitoring — five phases with inputs, outputs and who does what — followed by
 * the proposed national rollout roadmap (illustrative targets).
 */
export const DeploymentJourney: React.FC = () => {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState(0);
  const [road, setRoad] = useState(0);
  const auto = useAutoAdvance(DEPLOY_PHASES.length, phase, setPhase, 6000);
  const ph = DEPLOY_PHASES[phase];
  const r = ROLLOUT[road];

  return (
    <div className="space-y-6">
      <div ref={auto.ref} {...auto.hoverProps} className="ui-card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <h3 className="ui-subtitle">Deployment, phase by phase</h3>
            <p className="mt-1 text-[13.5px] text-fg-muted">For one vessel: what goes in, what comes out, and which tasks are SHIPLOOP’s versus the owner’s, engineers’, lenders’ and verifiers’.</p>
          </div>
          {!reduce && (
            <button type="button" onClick={() => (auto.held ? auto.resume() : auto.hold())} className="calc-btn-secondary !h-8 !px-2.5" aria-label={auto.held ? 'Resume auto-play' : 'Pause auto-play'}>
              {auto.held ? <Play className="w-3.5 h-3.5" aria-hidden /> : <Pause className="w-3.5 h-3.5" aria-hidden />}
            </button>
          )}
        </div>
        <div className="mt-5">
          <StageRail stages={DEPLOY_PHASES.map(d => ({ key: d.key, label: d.label }))} active={phase} onSelect={i => { auto.hold(); setPhase(i); }} idPrefix="deploy" ariaLabel="Deployment phases" playing={auto.playing} />
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={ph.key} id="deploy-panel" role="tabpanel" aria-labelledby={`deploy-tab-${phase}`} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.25, ease: EASE }} className="mt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="font-display text-[19px] font-bold text-fg">Phase {phase + 1} · {ph.title}</h4>
              <span className="text-[12.5px] text-fg-muted">{ph.label}</span>
            </div>
            <p className="mt-1.5 text-[14.5px] text-fg-muted">{ph.summary}</p>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-lg border border-line p-3.5">
                <div className="ui-label flex items-center gap-1.5"><ArrowDownToLine className="w-3.5 h-3.5" aria-hidden /> Inputs</div>
                <ul className="mt-2 ui-bullets is-muted">{ph.inputs.map(x => <li key={x}>{x}</li>)}</ul>
              </div>
              <div className="rounded-lg border border-line p-3.5">
                <div className="ui-label flex items-center gap-1.5"><ArrowUpFromLine className="w-3.5 h-3.5" aria-hidden /> Outputs</div>
                <ul className="mt-2 ui-bullets is-muted">{ph.outputs.map(x => <li key={x}>{x}</li>)}</ul>
              </div>
              <div className="rounded-lg border border-[rgb(34_211_238/0.4)] bg-[rgb(34_211_238/0.04)] p-3.5">
                <div className="flex items-center justify-between gap-2"><span className="ui-label text-accent">SHIPLOOP’s part</span><StatusBadge kind="proposed" label="Proposed" /></div>
                <ul className="mt-2 ui-bullets">{ph.shiploop.map(x => <li key={x}>{x}</li>)}</ul>
              </div>
              <div className="rounded-lg border border-line p-3.5">
                <div className="ui-label">Done by others</div>
                <ul className="mt-2 space-y-2">
                  {ph.others.map(o => (
                    <li key={o.who + o.does} className="text-[13px]">
                      <span className="inline-flex h-5 items-center rounded bg-white/[0.06] px-1.5 text-[11px] font-medium text-fg">{WHO_LABEL[o.who]}</span>
                      <span className="block mt-0.5 text-fg-muted">{o.does}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
        <p className="mt-5 border-t border-line pt-3 text-[12.5px] text-fg-muted">SHIPLOOP would not approve loans, certify savings or guarantee repayment — those remain with lenders, independent verifiers and the contracting parties.</p>
      </div>

      <div>
        <SubHeading eyebrow="Proposed rollout roadmap" title="From a pilot to a national platform" lede="Illustrative targets for scaling across India — none of these phases has started." aside={<StatusBadge kind="target" label="Illustrative targets" />} />
        <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <ol className="relative grid gap-2">
            <span className="absolute left-[15px] top-4 bottom-4 w-px bg-line" aria-hidden />
            {ROLLOUT.map((x, i) => (
              <li key={x.phase}>
                <button type="button" aria-pressed={i === road} onClick={() => setRoad(i)} className={`relative w-full flex items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${i === road ? 'border-accent bg-[rgb(34_211_238/0.06)]' : 'border-transparent hover:border-line'}`}>
                  <span className={`relative z-10 mt-0.5 inline-flex w-[22px] h-[22px] shrink-0 items-center justify-center rounded-full border text-[10.5px] font-mono ${i <= road ? 'border-accent bg-accent text-ink-950' : 'border-line-strong bg-ink-950 text-fg-muted'}`}>{i + 1}</span>
                  <span>
                    <span className="block text-[14px] font-semibold text-fg">{x.title}</span>
                    <span className="block text-[12.5px] text-fg-muted">{x.months} · {x.target}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={r.phase} initial={reduce ? false : { opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.22, ease: EASE }} className="ui-card">
              <div className="ui-label">{r.phase} · {r.months}</div>
              <h4 className="mt-1 font-display text-[18px] font-bold text-fg">{r.title}</h4>
              <div className="mt-1 ui-figure text-[14px] text-accent">{r.target}</div>
              <p className="mt-2 text-[14px] leading-relaxed text-fg-muted">{r.desc}</p>
              <div className="mt-3 ui-label">Key milestones</div>
              <ul className="mt-2 ui-bullets">{r.milestones.map(m => <li key={m}>{m}</li>)}</ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
