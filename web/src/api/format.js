export const fAUD = (n) => (n ?? 0).toLocaleString(undefined, { style:'currency', currency:'AUD' });
export const fPct = (n) => `${(n ?? 0).toFixed(2)}%`;
export const fDate = (s) => new Date(s).toLocaleDateString();
