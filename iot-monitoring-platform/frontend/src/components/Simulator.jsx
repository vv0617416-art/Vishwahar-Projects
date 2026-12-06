import { useState } from 'react';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { num } from '../lib/utils';
import { Badge, Card } from './ui';

const mid = (lo, hi, def) => (lo !== null && hi !== null ? (lo + hi) / 2 : hi !== null ? hi * 0.7 : lo !== null ? lo * 1.3 : def);
const r1 = (x) => Math.round(x * 10) / 10;

function normalValues(d) {
  const vmax = num(d.vibration_max);
  const bmin = num(d.battery_min);
  return {
    temperature: r1(mid(num(d.temperature_min), num(d.temperature_max), 45)),
    humidity: Math.min(100, r1(mid(num(d.humidity_min), num(d.humidity_max), 50))),
    vibration: r1(vmax !== null ? vmax * 0.4 : 2),
    battery_level: Math.min(100, r1(bmin !== null ? bmin + 40 : 85)),
  };
}

function violationValues(d) {
  return {
    ...normalValues(d),
    temperature: r1((num(d.temperature_max) ?? 80) + 10),
    vibration: r1((num(d.vibration_max) ?? 5) + 3),
    battery_level: Math.max(0, r1((num(d.battery_min) ?? 20) - 10)),
  };
}

/** Development helper. Every event_id starts with "sim-" so simulated readings are always labelled. */
export default function Simulator({ device, onSent }) {
  const [vals, setVals] = useState(() => normalValues(device));
  const [busy, setBusy] = useState(false);

  const send = async (v) => {
    setBusy(true);
    try {
      await api.sendReading(device.id, {
        event_id: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        temperature: Number(v.temperature),
        humidity: Number(v.humidity),
        vibration: Number(v.vibration),
        battery_level: Number(v.battery_level),
        recorded_at: new Date().toISOString(),
      });
      toast.success('Simulated reading sent');
      onSent?.();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const field = (key, label) => (
    <div>
      <label htmlFor={`sim-${key}`} className="mb-1 block text-sm font-medium">{label}</label>
      <input id={`sim-${key}`} type="number" step="0.1" className="input" value={vals[key]} onChange={(e) => setVals({ ...vals, [key]: e.target.value })} />
    </div>
  );

  return (
    <Card title="Sensor simulator" actions={<Badge tone="blue">Simulated data</Badge>}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {field('temperature', 'Temperature (°C)')}
        {field('humidity', 'Humidity (%)')}
        {field('vibration', 'Vibration (mm/s)')}
        {field('battery_level', 'Battery (%)')}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn-primary" disabled={busy} onClick={() => send(vals)}>Send reading</button>
        <button className="btn-light" disabled={busy} onClick={() => { const v = normalValues(device); setVals(v); send(v); }}>Send normal reading</button>
        <button className="btn-danger" disabled={busy} onClick={() => { const v = violationValues(device); setVals(v); send(v); }}>Trigger threshold violation</button>
      </div>
    </Card>
  );
}
