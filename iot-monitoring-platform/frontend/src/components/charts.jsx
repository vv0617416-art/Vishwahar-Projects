import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DEVICE_STATUSES, SENSORS, SEVERITIES, isSimulated, num, parseUtc, titleCase } from '../lib/utils';

const STATUS_COLORS = { ONLINE: '#16a34a', OFFLINE: '#9ca3af', WARNING: '#ca8a04', ERROR: '#dc2626' };
const SEV_COLORS = { LOW: '#2563eb', MEDIUM: '#ca8a04', HIGH: '#ea580c', CRITICAL: '#dc2626' };

/** One sensor over a time window, with the device's limits drawn as dashed lines. */
export function SensorChart({ readings, sensor, device, rangeMs, height = 240 }) {
  const meta = SENSORS[sensor];
  const data = useMemo(() => {
    const since = Date.now() - rangeMs;
    return (readings || [])
      .map((r) => ({ t: parseUtc(r.recorded_at).getTime(), v: r[sensor], sim: isSimulated(r) }))
      .filter((p) => p.v !== null && p.v !== undefined && p.t >= since)
      .sort((a, b) => a.t - b.t);
  }, [readings, sensor, rangeMs]);

  const lo = device && meta.min ? num(device[meta.min]) : null;
  const hi = device && meta.max ? num(device[meta.max]) : null;

  if (data.length === 0) {
    return <p className="py-10 text-center text-sm text-gray-500">No {meta.label.toLowerCase()} readings in this time range.</p>;
  }

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="#e5e7eb" />
          <XAxis dataKey="t" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={(t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} tick={{ fontSize: 12 }} />
          <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12 }} width={40} />
          <Tooltip
            labelFormatter={(t) => new Date(t).toLocaleString()}
            formatter={(v, _n, p) => [`${Number(v).toFixed(1)} ${meta.unit}${p.payload.sim ? ' (simulated)' : ''}`, meta.label]}
          />
          {hi !== null && <ReferenceLine y={hi} stroke="#dc2626" strokeDasharray="4 4" />}
          {lo !== null && <ReferenceLine y={lo} stroke="#ca8a04" strokeDasharray="4 4" />}
          <Line type="monotone" dataKey="v" stroke={meta.color} strokeWidth={2} dot={data.length < 40} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusPie({ devices }) {
  const data = DEVICE_STATUSES.map((s) => ({ name: titleCase(s), key: s, value: devices.filter((d) => d.is_active && d.status === s).length })).filter((d) => d.value > 0);
  if (!data.length) return <p className="py-10 text-center text-sm text-gray-500">No active devices yet.</p>;
  return (
    <div style={{ height: 220 }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={75} isAnimationActive={false} label>
            {data.map((d) => <Cell key={d.key} fill={STATUS_COLORS[d.key]} />)}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SeverityBars({ alerts }) {
  if (!alerts.length) return <p className="py-10 text-center text-sm text-gray-500">No active alerts.</p>;
  const data = SEVERITIES.map((s) => ({ name: titleCase(s), key: s, count: alerts.filter((a) => a.severity === s).length }));
  return (
    <div style={{ height: 220 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
          <CartesianGrid stroke="#e5e7eb" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="count" isAnimationActive={false}>
            {data.map((d) => <Cell key={d.key} fill={SEV_COLORS[d.key]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
