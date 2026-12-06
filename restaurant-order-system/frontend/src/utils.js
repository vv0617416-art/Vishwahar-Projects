export const money = (n) => `₹${Number(n || 0).toFixed(2)}`;
export const fmtDate = (d) => new Date(d).toLocaleString();
// datetime-local value -> naive ISO string the backend compares with datetime.now()
export const toNaiveISO = (v) => (v.length === 16 ? `${v}:00` : v);
