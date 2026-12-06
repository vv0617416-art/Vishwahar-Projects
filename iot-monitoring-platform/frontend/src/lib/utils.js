// ---------- constants ----------
export const SENSORS = {
  temperature: { label: 'Temperature', unit: '°C', color: '#CF3A2E', min: 'temperature_min', max: 'temperature_max', ruleType: 'TEMPERATURE' },
  humidity: { label: 'Humidity', unit: '%', color: '#3B6FB6', min: 'humidity_min', max: 'humidity_max', ruleType: 'HUMIDITY' },
  vibration: { label: 'Vibration', unit: 'mm/s', color: '#B77A00', min: null, max: 'vibration_max', ruleType: 'VIBRATION' },
  battery_level: { label: 'Battery', unit: '%', color: '#1F8F5F', min: 'battery_min', max: null, ruleType: 'BATTERY' },
};

export const TIME_RANGES = [
  { key: '15m', label: '15 min', ms: 15 * 60e3 },
  { key: '1h', label: '1 hour', ms: 3600e3 },
  { key: '6h', label: '6 hours', ms: 6 * 3600e3 },
  { key: '24h', label: '24 hours', ms: 24 * 3600e3 },
  { key: '7d', label: '7 days', ms: 7 * 24 * 3600e3 },
];

export const DEVICE_STATUSES = ['ONLINE', 'OFFLINE', 'WARNING', 'ERROR'];
export const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
export const ALERT_STATUSES = ['OPEN', 'ACKNOWLEDGED', 'RESOLVED'];
export const TASK_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
export const SEV_ORDER = { LOW: 0, MEDIUM: 1, HIGH: 2, CRITICAL: 3 };
export const TASK_TRANSITIONS = {
  PENDING: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

// ---------- roles ----------
export const can = {
  manage: (u) => u?.role === 'Admin',
  operate: (u) => u?.role === 'Admin' || u?.role === 'Operator',
};

// ---------- time ----------
/** The API returns UTC datetimes, sometimes without a "Z". Always parse them as UTC. */
export function parseUtc(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const s = String(value);
  const hasTz = /([zZ]|[+-]\d{2}:?\d{2})$/.test(s);
  return new Date(hasTz ? s : `${s}Z`);
}

export function fmtDateTime(value) {
  const d = parseUtc(value);
  if (!d || isNaN(d)) return '—';
  return d.toLocaleString(undefined, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function fmtDate(value) {
  if (!value) return '—';
  const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : parseUtc(value);
  return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
}

export function timeAgo(value) {
  const d = parseUtc(value);
  if (!d || isNaN(d)) return 'never';
  const s = Math.max(0, Math.round((Date.now() - d.getTime()) / 1000));
  if (s < 10) return 'just now';
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export const todayStr = () => new Date().toISOString().slice(0, 10);
export const isOverdue = (t) => !!t.due_date && t.due_date < todayStr() && ['PENDING', 'IN_PROGRESS'].includes(t.status);

// ---------- devices ----------
/** A device is stale when it should be reporting but has been silent for 3 intervals (min 2 minutes). */
export function staleState(device) {
  if (!device.is_active) return null;
  if (!device.last_seen_at) return 'NO_DATA';
  const limit = Math.max(120, (device.reporting_interval_seconds || 60) * 3) * 1000;
  return Date.now() - parseUtc(device.last_seen_at).getTime() > limit ? 'STALE' : null;
}

export const isSimulated = (reading) => String(reading.event_id || '').startsWith('sim-');
export const num = (v) => (v === null || v === undefined || v === '' ? null : Number(v));
export const fmtVal = (v, digits = 1) => (v === null || v === undefined ? '—' : Number(v).toFixed(digits));

/** Which limits does a reading breach for this device? */
export function violations(device, r) {
  const out = [];
  const chk = (key, v, min, max) => {
    if (v === null || v === undefined) return;
    if (min !== null && min !== undefined && v < Number(min)) out.push(`${key} below ${min}`);
    if (max !== null && max !== undefined && v > Number(max)) out.push(`${key} above ${max}`);
  };
  chk('temperature', r.temperature, device.temperature_min, device.temperature_max);
  chk('humidity', r.humidity, device.humidity_min, device.humidity_max);
  chk('vibration', r.vibration, null, device.vibration_max);
  chk('battery', r.battery_level, device.battery_min, null);
  return out;
}

// ---------- predictive maintenance (explainable, rule-based, 0-100) ----------
export const RISK_FORMULA = [
  'Threshold violations (max 30): 3 points for each of the last 100 readings outside the device\'s configured ranges.',
  'Vibration trend (max 20): newest 10 vs previous 10 vibration readings; 1 point for every 2% increase.',
  'Alert history (max 30): 10 points per CRITICAL and 5 per HIGH alert in the last 30 days.',
  'Age and upkeep (max 20): 2 points per year since installation (max 10) plus 5 per overdue maintenance task (max 10).',
  'Category: below 30 is LOW, 30 to 59 is MEDIUM, 60 or more is HIGH.',
];

export function computeRisk({ device, readings = [], alerts = [], tasks = [] }) {
  const latest = readings.slice(0, 100);
  const breaches = latest.filter((r) => violations(device, r).length > 0).length;
  const f1 = Math.min(30, breaches * 3);

  const vib = latest.map((r) => r.vibration).filter((v) => v !== null && v !== undefined);
  const avg = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  let rise = 0;
  if (vib.length >= 20) {
    const recent = avg(vib.slice(0, 10));
    const before = avg(vib.slice(10, 20));
    if (before > 0) rise = Math.max(0, ((recent - before) / before) * 100);
  }
  const f2 = Math.min(20, Math.round(rise / 2));

  const cutoff = Date.now() - 30 * 86400e3;
  const recentAlerts = alerts.filter((a) => parseUtc(a.triggered_at).getTime() >= cutoff);
  const crit = recentAlerts.filter((a) => a.severity === 'CRITICAL').length;
  const high = recentAlerts.filter((a) => a.severity === 'HIGH').length;
  const f3 = Math.min(30, crit * 10 + high * 5);

  const years = Math.max(0, (Date.now() - new Date(`${device.installation_date}T00:00:00`).getTime()) / (365.25 * 86400e3));
  const overdue = tasks.filter(isOverdue).length;
  const f4 = Math.min(10, Math.floor(years * 2)) + Math.min(10, overdue * 5);

  const score = f1 + f2 + f3 + f4;
  const category = score >= 60 ? 'HIGH' : score >= 30 ? 'MEDIUM' : 'LOW';
  return {
    score,
    category,
    factors: [
      { label: 'Threshold violations', points: f1, max: 30, detail: `${breaches} of last ${latest.length} readings out of range` },
      { label: 'Vibration trend', points: f2, max: 20, detail: vib.length >= 20 ? `${rise.toFixed(0)}% rise vs previous 10 readings` : 'Needs 20 vibration readings' },
      { label: 'Alert history', points: f3, max: 30, detail: `${crit} critical, ${high} high in 30 days` },
      { label: 'Age and upkeep', points: f4, max: 20, detail: `${years.toFixed(1)} years old, ${overdue} overdue task(s)` },
    ],
  };
}

// ---------- misc ----------
export const cx = (...c) => c.filter(Boolean).join(' ');
export const titleCase = (s) => String(s || '').toLowerCase().replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
export function paginate(items, page, size) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const p = Math.min(page, pages);
  return { rows: items.slice((p - 1) * size, p * size), page: p, pages, total: items.length };
}
