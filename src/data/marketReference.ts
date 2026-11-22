/**
 * Market reference values used ONLY for display conversions (e.g. showing a
 * USD equivalent next to a rupee figure). None of these feed the financial
 * model — the model works entirely in INR from the user's inputs.
 *
 * Sources (checked Nov 2026):
 * - USD/INR ≈ 92.7 (interbank mid-market, 20–22 Nov 2026; Trading Economics / MTFX)
 */
export const USD_INR_REF = 92.7;
export const FX_AS_OF = 'Nov 2026';

/** ₹ Crore → US$ millions, at the reference rate. */
export const croreToUsdM = (crore: number) => (crore * 1e7) / USD_INR_REF / 1e6;
