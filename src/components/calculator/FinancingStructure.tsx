import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { SimulationParams, SimulationResult } from '../../types';
import { AnimatedNumber } from '../ux/AnimatedNumber';

/**
 * The core model's own outputs, unchanged: loan repayment, lender and owner
 * returns, the four-stage timeline and the return decomposition. Every figure
 * here comes straight from calculateSimulation().
 */
export const FinancingStructure: React.FC<{ params: SimulationParams; result: SimulationResult }> = ({ params, result }) => {
  const reduce = useReducedMotion();
  const rate = params.interestRateAnnualPercent ?? 0;
  const tiles = [
    { label: 'Base loan repayment', value: <>₹<AnimatedNumber value={result.annualRepaymentINR} /> <span className="calc-unit">Cr/yr</span></>,
      sub: `₹${(result.monthlyRepaymentINR * 100).toFixed(2)} L/mo · ${result.baseTenureMonths} mo (${result.baseTenureYears} yrs)` },
    { label: 'Loan completion', value: <>100% <span className="calc-unit">repaid</span></>, sub: `₹${result.bankPrincipalRecoveredINR.toFixed(2)} Cr principal repaid` },
    { label: 'Additional bank profit', value: <>{result.additionalBankProfitINR > 0 ? <>+₹<AnimatedNumber value={result.additionalBankProfitINR} /></> : '₹0.00'} <span className="calc-unit">Cr</span></>,
      sub: result.additionalProfitPeriodMonths > 0 ? `${result.bankSharePercent}% of ${result.additionalProfitPeriodMonths} mo profit period` : '0 mo (no extra profit period)' },
    { label: 'Additional owner profit', value: <>{result.additionalOwnerProfitINR > 0 ? <>+₹<AnimatedNumber value={result.additionalOwnerProfitINR} /></> : '₹0.00'} <span className="calc-unit">Cr</span></>,
      sub: result.additionalProfitPeriodMonths > 0 ? `${result.ownerSharePercent}% of ${result.additionalProfitPeriodMonths} mo profit period` : '0 mo (no extra profit period)' },
    { label: 'Total bank return', value: <>₹<AnimatedNumber value={result.bankTotalReturnINR} /> <span className="calc-unit">Cr</span></>, sub: `Net gain: +₹${result.bankNetGainINR.toFixed(2)} Cr` },
    { label: 'Total shipowner benefit', value: <>₹<AnimatedNumber value={result.tenYearCumulativeNetOwnerBenefitINR} /> <span className="calc-unit">Cr</span></>, sub: '10-year cumulative net profit (core model)' },
  ];
  const stages = [
    { n: '01', title: 'Financing start', body: `₹${result.financedAmountINR.toFixed(2)} Cr upfront CAPEX funded by the lender`, tone: 'neutral' },
    { n: '02', title: 'Base loan term', body: `${result.baseTenureYears} yrs (${result.baseTenureMonths} mo) @ ₹${result.annualRepaymentINR.toFixed(2)} Cr/yr`, foot: '→ 100% principal repaid', tone: 'warn' },
    { n: '03', title: 'Additional profit', body: result.additionalProfitPeriodMonths > 0 ? `${result.additionalProfitPeriodMonths} mo: Bank ${result.bankSharePercent}% / Owner ${result.ownerSharePercent}%` : 'Profit period set to 0 months', foot: result.additionalProfitPeriodMonths > 0 ? `+₹${result.additionalProfitTotalSavingsINR.toFixed(2)} Cr distributed` : 'Additional bank profit = ₹0.00', tone: result.additionalProfitPeriodMonths > 0 ? 'accent' : 'muted' },
    { n: '04', title: 'Owner retention', body: 'Loan closed. 100% of fuel savings to the owner', foot: `+₹${result.availableVerifiedSavingsINR.toFixed(2)} Cr/yr`, tone: 'good' },
  ];

  return (
    <motion.section
      aria-labelledby="fin-structure-title"
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="calc-card"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id="fin-structure-title" className="calc-card-title">Financing structure</h3>
        <span className="text-[12px] text-fg-muted">DSCR <span className="font-mono text-fg">{result.debtServiceCoverageRatio.toFixed(2)}×</span> · Verified savings <span className="font-mono text-fg">₹{result.availableVerifiedSavingsINR.toFixed(2)} Cr/yr</span></span>
      </div>
      <p className="mt-0.5 text-[12.5px] text-fg-muted">How the loan is repaid and who receives what, straight from the core SHIPLOOP model. The base loan term and the additional profit period are separate phases.</p>

      <div className="mt-4 grid grid-cols-2 lg:grid-cols-3 gap-px rounded-md overflow-hidden border border-line bg-line">
        {tiles.map(t => (
          <div key={t.label} className="calc-kpi">
            <div className="text-[12px] text-fg-muted">{t.label}</div>
            <div className="mt-1 font-mono text-[18px] font-semibold text-fg leading-tight">{t.value}</div>
            <div className="mt-0.5 text-[11.5px] text-fg-muted">{t.sub}</div>
          </div>
        ))}
      </div>

      <ol className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-2" aria-label="Financing timeline">
        {stages.map(s => (
          <li key={s.n} className={`calc-stage tone-${s.tone}`}>
            <div className="text-[11px] font-mono text-fg-subtle">Stage {s.n}</div>
            <div className="text-[13px] font-semibold text-fg mt-0.5">{s.title}</div>
            <div className="text-[12px] text-fg-muted mt-1 leading-snug">{s.body}</div>
            {s.foot && <div className="text-[11.5px] text-fg mt-1 font-mono">{s.foot}</div>}
          </li>
        ))}
      </ol>
      <p className="mt-2 text-[12px] text-fg-muted">Loan period {result.baseTenureYears} yrs → 100% repaid → profit period {result.additionalProfitPeriodMonths} mo · total {result.totalTimelineYears.toFixed(1)} yrs</p>

      <div className="mt-4 grid sm:grid-cols-2 gap-3">
        <div className="rounded-md border border-line p-3">
          <div className="flex justify-between text-[13px] font-semibold text-fg"><span>Lender total return</span><span className="font-mono">₹{result.bankTotalReturnINR.toFixed(2)} Cr</span></div>
          <dl className="mt-2 space-y-1 text-[12px]">
            <div className="flex justify-between"><dt className="text-fg-muted">Principal repaid</dt><dd className="font-mono text-fg">₹{result.bankPrincipalRecoveredINR.toFixed(2)} Cr (100%)</dd></div>
            <div className="flex justify-between"><dt className="text-fg-muted">Interest earned</dt><dd className="font-mono text-fg">{rate > 0 ? `₹${result.bankInterestEarnedINR.toFixed(2)} Cr (${rate.toFixed(1)}%)` : '₹0.00 Cr (0%)'}</dd></div>
            <div className="flex justify-between"><dt className="text-fg-muted">Profit period ({result.bankSharePercent}%)</dt><dd className="font-mono text-fg">{result.additionalBankProfitINR > 0 ? `+₹${result.additionalBankProfitINR.toFixed(2)} Cr` : '₹0.00 Cr'}</dd></div>
            <div className="flex justify-between pt-1 border-t border-line"><dt className="text-fg">Net gain above principal</dt><dd className="font-mono text-fg">+₹{result.bankNetGainINR.toFixed(2)} Cr ({result.bankAnnualizedYieldPercent.toFixed(1)}% yield)</dd></div>
          </dl>
        </div>
        <div className="rounded-md border border-line p-3">
          <div className="flex justify-between text-[13px] font-semibold text-fg"><span>Shipowner benefit breakdown</span><span className="font-mono">₹{result.tenYearCumulativeNetOwnerBenefitINR.toFixed(2)} Cr</span></div>
          <dl className="mt-2 space-y-1 text-[12px]">
            <div className="flex justify-between"><dt className="text-fg-muted">Base-term annual surplus</dt><dd className="font-mono text-fg">+₹{result.ownerBaseTermAnnualSurplusINR.toFixed(2)} Cr/yr</dd></div>
            <div className="flex justify-between"><dt className="text-fg-muted">Profit period ({result.ownerSharePercent}%)</dt><dd className="font-mono text-fg">{result.additionalOwnerProfitINR > 0 ? `+₹${result.additionalOwnerProfitINR.toFixed(2)} Cr` : '₹0.00 Cr'}</dd></div>
            <div className="flex justify-between"><dt className="text-fg-muted">After financing — 100% retained</dt><dd className="font-mono text-fg">₹{result.postDebtAnnualOwnerINR.toFixed(2)} Cr/yr</dd></div>
            <div className="flex justify-between pt-1 border-t border-line"><dt className="text-fg">10-year cumulative net profit</dt><dd className="font-mono text-fg">₹{result.tenYearCumulativeNetOwnerBenefitINR.toFixed(2)} Cr</dd></div>
          </dl>
        </div>
      </div>
    </motion.section>
  );
};
