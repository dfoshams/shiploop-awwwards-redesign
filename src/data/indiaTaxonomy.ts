/**
 * How each Indian financing channel should be read — derived only from the
 * status, support and retrofit fields already recorded in indiaFinance.ts.
 * Form = what kind of money or instrument it is; maturity = how real it is
 * today; eligibility = whether a maritime retrofit is confirmed to qualify.
 */
export type Form = 'Loan' | 'Lease' | 'Equity or investment fund' | 'Interest support' | 'Government grant · credit-risk cover' | 'Government framework' | 'Green-finance framework' | 'Policy status' | 'Potential financing channel';
export type Maturity = 'Operational scheme' | 'Announced framework' | 'Draft' | 'Concept';
export type Eligibility = 'Confirmed route · case-by-case approval' | 'Eligibility requires verification' | 'Not designed for retrofits' | 'Not applicable' | 'Not available in India today';

export interface Taxon { form: Form; maturity: Maturity; eligibility: Eligibility }

const RULES: [string, Taxon][] = [
  ['Bank term loan', { form: 'Loan', maturity: 'Operational scheme', eligibility: 'Confirmed route · case-by-case approval' }],
  ['Framework for acceptance of Green Deposits', { form: 'Green-finance framework', maturity: 'Operational scheme', eligibility: 'Eligibility requires verification' }],
  ['Infrastructure status', { form: 'Policy status', maturity: 'Operational scheme', eligibility: 'Eligibility requires verification' }],
  ['Sagarmala Finance', { form: 'Loan', maturity: 'Operational scheme', eligibility: 'Eligibility requires verification' }],
  ['SIDBI', { form: 'Loan', maturity: 'Operational scheme', eligibility: 'Eligibility requires verification' }],
  ['Savings-backed retrofit SPV', { form: 'Potential financing channel', maturity: 'Concept', eligibility: 'Not available in India today' }],
  ['Equipment lease', { form: 'Lease', maturity: 'Operational scheme', eligibility: 'Not available in India today' }],
  ['Climate Finance Taxonomy', { form: 'Green-finance framework', maturity: 'Draft', eligibility: 'Not applicable' }],
  ['Poseidon Principles', { form: 'Green-finance framework', maturity: 'Operational scheme', eligibility: 'Not applicable' }],
  ['Maritime Investment Fund', { form: 'Equity or investment fund', maturity: 'Announced framework', eligibility: 'Eligibility requires verification' }],
  ['Interest Incentivisation Fund', { form: 'Interest support', maturity: 'Announced framework', eligibility: 'Eligibility requires verification' }],
  ['Shipbuilding Financial Assistance', { form: 'Government grant · credit-risk cover', maturity: 'Operational scheme', eligibility: 'Not designed for retrofits' }],
  ['Harit Nauka', { form: 'Government framework', maturity: 'Operational scheme', eligibility: 'Not applicable' }],
  ['Green Tug', { form: 'Government framework', maturity: 'Operational scheme', eligibility: 'Not applicable' }],
  ['EXIM Bank', { form: 'Loan', maturity: 'Operational scheme', eligibility: 'Not applicable' }],
];

export function taxonOf(name: string): Taxon {
  return RULES.find(([k]) => name.includes(k))?.[1] ?? { form: 'Potential financing channel', maturity: 'Operational scheme', eligibility: 'Eligibility requires verification' };
}

export const ELIGIBILITY_TONE: Record<Eligibility, string> = {
  'Confirmed route · case-by-case approval': 'is-confirmed',
  'Eligibility requires verification': 'is-potential',
  'Not designed for retrofits': 'is-na',
  'Not applicable': 'is-na',
  'Not available in India today': 'is-draft',
};
export const MATURITY_TONE: Record<Maturity, string> = {
  'Operational scheme': 'is-confirmed', 'Announced framework': 'is-target', 'Draft': 'is-draft', 'Concept': 'is-proposed',
};
