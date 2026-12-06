import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../lib/useFetch';
import { RISK_FORMULA, SENSORS, TIME_RANGES, DEVICE_STATUSES, can, computeRisk, fmtDate, fmtDateTime, fmtVal, isOverdue, isSimulated, paginate, parseUtc, titleCase, violations } from '../lib/utils';
import { Async, Badge, Card, ErrorBox, Loading, Pagination, StatusBadge, confirmBox } from '../components/ui';
import { DeviceStatus, LastSeen } from '../components/DeviceBits';
import { SensorChart } from '../components/charts';
import DeviceForm from '../components/DeviceForm';
import TaskForm from '../components/TaskForm';
import Simulator from '../components/Simulator';

function RiskCard({ risk, canCreate, onCreate }) {
  return (
    <Card title="Maintenance risk">
      <p className="text-3xl font-bold">{risk.score} <span className="text-base font-normal text-gray-500">/ 100</span></p>
      <p className="mt-1"><StatusBadge kind="risk" value={risk.category} /> risk</p>
      <ul className="mt-3 space-y-2 text-sm">
        {risk.factors.map((f) => (
          <li key={f.label}>
            <div className="flex justify-between"><span>{f.label}</span><span className="text-gray-500">{f.points} / {f.max}</span></div>
            <p className="text-xs text-gray-500">{f.detail}</p>
          </li>
        ))}
      </ul>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-blue-600">How the score is calculated</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-gray-600">{RISK_FORMULA.map((r) => <li key={r}>{r}</li>)}</ul>
      </details>
      {risk.category === 'HIGH' && canCreate && <button className="btn-primary mt-3 w-full" onClick={onCreate}>Create maintenance task</button>}
    </Card>
  );
}

export default function DeviceDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const device = useFetch(() => api.device(id), [id], { live: true });
  const readings = useFetch(() => api.deviceReadings(id, 3), [id], { live: true });
  const alerts = useFetch(() => api.alerts(), [id], { live: true });
  const tasks = useFetch(() => api.tasks({ device_id: id }), [id], { live: true });
  const sites = useFetch(() => api.sites(), []);

  const [range, setRange] = useState('1h');
  const [sensors, setSensors] = useState(['temperature', 'vibration']);
  const [rPage, setRPage] = useState(1);
  const [editing, setEditing] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);

  const d = device.data;
  const rangeMs = TIME_RANGES.find((r) => r.key === range).ms;
  const myAlerts = useMemo(() => (alerts.data || []).filter((a) => String(a.device_id) === String(id)), [alerts.data, id]);
  const risk = useMemo(() => (d && readings.data && alerts.data && tasks.data ? computeRisk({ device: d, readings: readings.data, alerts: myAlerts, tasks: tasks.data }) : null), [d, readings.data, alerts.data, tasks.data, myAlerts]);
  const inRange = useMemo(() => (readings.data || []).filter((r) => parseUtc(r.recorded_at).getTime() >= Date.now() - rangeMs).length, [readings.data, rangeMs]);
  const latest = readings.data?.[0];

  const refreshAll = () => { device.refresh(); readings.refresh(); alerts.refresh(); tasks.refresh(); };

  const setActive = async (active) => {
    if (!active && !confirmBox('Deactivate this device? It will stop accepting readings.')) return;
    try {
      if (active) await api.updateDevice(id, { is_active: true });
      else await api.deactivateDevice(id);
      toast.success(active ? 'Device activated' : 'Device deactivated');
      device.refresh();
    } catch (e) { toast.error(errMsg(e)); }
  };
  const setStatus = async (status) => {
    try { await api.updateDevice(id, { status }); toast.success(`Status set to ${titleCase(status)}`); device.refresh(); } catch (e) { toast.error(errMsg(e)); }
  };
  const toggleSensor = (k) => setSensors((s) => (s.includes(k) ? (s.length > 1 ? s.filter((x) => x !== k) : s) : [...s, k]));

  if (device.error) return <div className="card"><ErrorBox message={device.error} onRetry={device.reload} /></div>;
  if (!d) return <Loading />;

  const siteName = sites.data?.find((s) => s.id === d.site_id)?.name || `Site #${d.site_id}`;
  const rp = paginate(readings.data || [], rPage, 10);

  return (
    <>
      <Link to="/devices" className="mb-3 inline-block text-sm text-blue-600 underline">&larr; All devices</Link>

      <Card className="mb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold">{d.name} <DeviceStatus device={d} /></h1>
            <p className="mt-1 text-sm text-gray-600">{d.device_code} - {d.device_type} - {siteName} - {d.location}</p>
            <p className="text-sm text-gray-600">Installed {fmtDate(d.installation_date)} - reports every {d.reporting_interval_seconds}s</p>
            <p className="text-sm text-gray-600">Last seen: <LastSeen device={d} /></p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {can.manage(user) && (
              <>
                <select aria-label="Set status" className="input w-auto" value={d.status} onChange={(e) => setStatus(e.target.value)}>
                  {DEVICE_STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
                </select>
                <button className="btn-light" onClick={() => setEditing(true)}>Edit</button>
                {d.is_active ? <button className="btn-danger" onClick={() => setActive(false)}>Deactivate</button> : <button className="btn-primary" onClick={() => setActive(true)}>Activate</button>}
              </>
            )}
            {can.operate(user) && <button className="btn-light" onClick={() => setTaskOpen(true)}>New task</button>}
          </div>
        </div>
        {latest && (
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-200 pt-3 sm:grid-cols-4">
            {Object.entries(SENSORS).map(([k, m]) => {
              const bad = violations(d, { [k]: latest[k] }).length > 0;
              return (
                <div key={k}>
                  <p className="text-xs text-gray-500">{m.label}</p>
                  <p className={`text-xl font-semibold ${bad ? 'text-red-600' : ''}`}>{fmtVal(latest[k])} <span className="text-sm font-normal text-gray-500">{m.unit}</span></p>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <div className="mb-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Sensor history" actions={
          <select aria-label="Time range" className="input w-auto" value={range} onChange={(e) => setRange(e.target.value)}>
            {TIME_RANGES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
          </select>
        }>
          <div className="mb-3 flex flex-wrap items-center gap-4 text-sm">
            {Object.entries(SENSORS).map(([k, m]) => (
              <label key={k} className="flex items-center gap-1.5">
                <input type="checkbox" checked={sensors.includes(k)} onChange={() => toggleSensor(k)} /> {m.label}
              </label>
            ))}
            <span className="ml-auto text-xs text-gray-500">{inRange} readings in range</span>
          </div>
          {readings.error ? <ErrorBox message={readings.error} onRetry={readings.reload} /> : readings.loading && !readings.data ? <Loading /> : (
            <div className="space-y-4">
              {sensors.map((k) => (
                <div key={k}>
                  <p className="mb-1 text-sm font-medium">{SENSORS[k].label} ({SENSORS[k].unit})</p>
                  <SensorChart readings={readings.data} sensor={k} device={d} rangeMs={rangeMs} height={200} />
                </div>
              ))}
            </div>
          )}
        </Card>

        <div className="space-y-4">
          {risk ? <RiskCard risk={risk} canCreate={can.operate(user)} onCreate={() => setTaskOpen(true)} /> : <Card title="Maintenance risk"><Loading /></Card>}
          <Card title="Expected ranges">
            <ul className="space-y-1 text-sm">
              <li>Temperature: {d.temperature_min ?? '-'} to {d.temperature_max ?? '-'} °C</li>
              <li>Humidity: {d.humidity_min ?? '-'} to {d.humidity_max ?? '-'} %</li>
              <li>Vibration: up to {d.vibration_max ?? '-'} mm/s</li>
              <li>Battery: at least {d.battery_min ?? '-'} %</li>
            </ul>
          </Card>
        </div>
      </div>

      {can.operate(user) && d.is_active && <div className="mb-4"><Simulator device={d} onSent={refreshAll} /></div>}

      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <Card title="Alert history">
          <Async state={alerts} isEmpty={() => myAlerts.length === 0} empty="No alerts for this device.">
            {() => (
              <ul className="divide-y divide-gray-100 text-sm">
                {myAlerts.slice(0, 8).map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <Link to={`/alerts/${a.id}`} className="block truncate text-blue-600 hover:underline">{a.title}</Link>
                      <p className="text-xs text-gray-500">{fmtDateTime(a.triggered_at)}</p>
                    </div>
                    <div className="flex gap-1"><StatusBadge kind="severity" value={a.severity} /><StatusBadge kind="alert" value={a.status} /></div>
                  </li>
                ))}
              </ul>
            )}
          </Async>
        </Card>
        <Card title="Maintenance records" actions={<Link to="/maintenance" className="text-sm text-blue-600 underline">All tasks</Link>}>
          <Async state={tasks} isEmpty={(t) => t.length === 0} empty="No maintenance tasks.">
            {(list) => (
              <ul className="divide-y divide-gray-100 text-sm">
                {list.slice(0, 8).map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <p className="truncate">{t.title}</p>
                      <p className={`text-xs ${isOverdue(t) ? 'text-red-600' : 'text-gray-500'}`}>{t.due_date ? `${isOverdue(t) ? 'Overdue, was due' : 'Due'} ${fmtDate(t.due_date)}` : 'No due date'}</p>
                    </div>
                    <div className="flex gap-1"><StatusBadge kind="task" value={t.status} /><StatusBadge kind="priority" value={t.priority} /></div>
                  </li>
                ))}
              </ul>
            )}
          </Async>
        </Card>
      </div>

      <div className="card overflow-hidden">
        <h2 className="border-b border-gray-200 px-4 py-2 font-semibold">Recent readings</h2>
        <Async state={readings} isEmpty={(r) => r.length === 0} empty="No readings received yet.">
          {() => (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-sm">
                  <thead className="border-b border-gray-200 bg-gray-50"><tr><th className="th">Recorded</th><th className="th">Temp</th><th className="th">Humidity</th><th className="th">Vibration</th><th className="th">Battery</th><th className="th">Source</th></tr></thead>
                  <tbody className="divide-y divide-gray-100">
                    {rp.rows.map((r) => (
                      <tr key={r.id} className={violations(d, r).length ? 'bg-red-50' : ''}>
                        <td className="td">{fmtDateTime(r.recorded_at)}</td>
                        <td className="td">{fmtVal(r.temperature)}</td><td className="td">{fmtVal(r.humidity)}</td><td className="td">{fmtVal(r.vibration)}</td><td className="td">{fmtVal(r.battery_level)}</td>
                        <td className="td">{isSimulated(r) ? <Badge tone="blue">Simulated</Badge> : <Badge>Device</Badge>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={rp.page} pages={rp.pages} total={rp.total} onPage={setRPage} />
            </>
          )}
        </Async>
      </div>

      <DeviceForm open={editing} onClose={() => setEditing(false)} device={d} onSaved={device.refresh} />
      <TaskForm open={taskOpen} onClose={() => setTaskOpen(false)} device={d} defaults={risk?.category === 'HIGH' ? { title: `Inspect ${d.name}`, priority: 'HIGH', description: `Risk score ${risk.score}/100. ${risk.factors.map((f) => `${f.label}: ${f.detail}`).join('. ')}.` } : {}} onSaved={tasks.refresh} />
    </>
  );
}
