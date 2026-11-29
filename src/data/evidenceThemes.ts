/**
 * The ten themes of the evidence library, and where each source came from.
 *
 * Every record lives in src/data/references.ts (unchanged — same claims, same
 * URLs, same attribution). This file only classifies them. A record can sit in
 * more than one theme; the first theme listed for it is its primary theme.
 */
import { EVIDENCE_REGISTRY, type EvidenceRecord } from './references';

export interface Theme { key: string; label: string; blurb: string; ids: string[] }

export const THEMES: Theme[] = [
  { key: 'maritime-finance', label: 'Maritime finance', blurb: 'Retrofit capital needs, fuel-price risk, charter contracts and the split incentive.',
    ids: ['FIN-001', 'FIN-004', 'MARKET-001', 'RISK-001', 'MARKET-002', 'CHARTER-001', 'CHARTER-002', 'CHARTER-003', 'INDIA-ORF'] },
  { key: 'retrofit-tech', label: 'Retrofit technology', blurb: 'Energy-saving technologies, their adoption and measured results.',
    ids: ['MARKET-003', 'FEET-PILOT-001', 'TECH-001', 'FIN-001'] },
  { key: 'flettner', label: 'Flettner rotor performance', blurb: 'Evidence for the base case: four medium rotors at 7.5%. Thin — one manufacturer source.',
    ids: ['TECH-001'] },
  { key: 'feet', label: 'FEET', blurb: 'The Fund for Energy Efficiency Technologies — the real-world benchmark.',
    ids: ['FEET-001', 'FEET-002', 'FEET-LEASE', 'FEET-PROJECTS', 'FEET-MV', 'FEET-PILOT-001'] },
  { key: 'india-policy', label: 'Indian maritime policy', blurb: 'Ministries, schemes, funds and drafts that shape an Indian deployment.',
    ids: ['INDIA-001', 'INDIA-002', 'INDIA-MDF', 'INDIA-IIF', 'INDIA-NGSP', 'INDIA-HARIT', 'INDIA-HML', 'INDIA-SBFAS', 'INDIA-HARITNAUKA', 'INDIA-GTTP', 'INDIA-DGMA', 'INDIA-COAST', 'INDIA-ICCT', 'INDIA-SMFCL'] },
  { key: 'banking', label: 'Banking & finance', blurb: 'Lending practice, payment waterfalls and green-finance frameworks.',
    ids: ['FIN-003', 'FIN-POSEIDON', 'INDIA-RBI-GD', 'INDIA-TAXONOMY', 'INDIA-SMFCL', 'INDIA-SIDBI', 'INDIA-IIF'] },
  { key: 'eu-uk', label: 'EU & UK regulation', blurb: 'EU ETS, UK ETS, FuelEU Maritime and EU MRV.',
    ids: ['REG-EUETS-001', 'REG-UKETS-001', 'REG-FUELEU-001', 'VERIFICATION-001'] },
  { key: 'carbon', label: 'Carbon & compliance', blurb: 'IMO frameworks, CII / EEXI and fuel-to-CO₂ conversion.',
    ids: ['POLICY-001', 'POLICY-002', 'REG-IMONET-001', 'EMISSIONS-001', 'REG-EUETS-001', 'REG-FUELEU-001'] },
  { key: 'mv', label: 'Measurement & verification', blurb: 'How savings are measured, normalised and independently checked.',
    ids: ['VERIFICATION-001', 'VERIFICATION-002', 'STD-ISO19030', 'FEET-MV', 'FEET-PILOT-001'] },
  { key: 'academic', label: 'Academic research', blurb: 'Peer-reviewed papers and university or think-tank research.',
    ids: ['ACAD-REHMATULLA', 'ACAD-AGNOLUCCI', 'CHARTER-001', 'FIN-004', 'INDIA-ICCT'] },
];

/** Records added by the v3 research pass (Nov 2026). Everything else was in the original repository. */
export const ADDED_IN_V3 = new Set([
  'INDIA-HML', 'INDIA-RBI-GD', 'INDIA-TAXONOMY', 'INDIA-SBFAS', 'INDIA-HARITNAUKA', 'INDIA-GTTP', 'INDIA-SIDBI',
  'INDIA-COAST', 'INDIA-DGMA', 'INDIA-ICCT', 'INDIA-ORF', 'FEET-LEASE', 'FEET-MV', 'FEET-PROJECTS', 'STD-ISO19030',
  'ACAD-REHMATULLA', 'ACAD-AGNOLUCCI',
]);

const GROUP_FALLBACK: Record<string, string> = {
  efficiency: 'maritime-finance', technology: 'retrofit-tech', mv: 'mv', finance: 'maritime-finance',
  regulation: 'carbon', contracts: 'maritime-finance', india: 'india-policy',
};

/** Themes a record belongs to (always at least one). */
export function themesOf(r: EvidenceRecord): string[] {
  const t = THEMES.filter(th => th.ids.includes(r.id)).map(th => th.key);
  return t.length ? t : [GROUP_FALLBACK[r.group ?? 'finance'] ?? 'maritime-finance'];
}

export const LIBRARY = EVIDENCE_REGISTRY.map(r => ({ record: r, themes: themesOf(r), added: ADDED_IN_V3.has(r.id) }));
