/** Consistent number formatting for the calculator, dashboard and report. */

const inr = new Intl.NumberFormat('en-IN');

/** ₹ Crore with fixed decimals, e.g. "₹5.06 Cr". Negative values get a true minus sign. */
export const cr = (v: number, d = 2) => `${v < 0 ? '−' : ''}₹${Math.abs(v).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d })} Cr`;

/** Signed ₹ Crore, e.g. "+₹1.20 Cr" / "−₹0.40 Cr". */
export const crSigned = (v: number, d = 2) => `${v > 0 ? '+' : v < 0 ? '−' : ''}₹${Math.abs(v).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d })} Cr`;

/** Compact ₹ Crore for axis ticks, e.g. "₹30", "−₹10". */
export const crTick = (v: number) => `${v < 0 ? '−' : ''}₹${Math.abs(Math.round(v * 10) / 10).toLocaleString('en-IN')}`;

export const tonnes = (v: number) => `${inr.format(Math.round(v))} t`;
export const rupees = (v: number) => `₹${inr.format(Math.round(v))}`;
export const pct = (v: number, d = 1) => `${v.toFixed(d)}%`;
export const years = (v: number | null, d = 1) => (v === null ? 'Not within project life' : `${v.toFixed(d)} yrs`);
export const ratio = (v: number) => `${v.toFixed(2)}×`;
export const int = (v: number) => inr.format(Math.round(v));
