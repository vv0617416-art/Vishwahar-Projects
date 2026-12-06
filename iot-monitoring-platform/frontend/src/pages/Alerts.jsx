import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../lib/useFetch';
import { ALERT_STATUSES, SEVERITIES, SEV_ORDER, can, fmtDateTime, paginate, timeAgo, titleCase } from '../lib/utils';
import { Async, Field, FormButtons, Modal, PageHeader, Pagination, StatusBadge, confirmBox } from '../components/ui';

const SIZE = 10;

export function ResolveModal({ alert, onClose, onDone }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { notes: '' } });
  const submit = async ({ notes }) => {
    try {
      await api.resolveAlert(alert.id, notes.trim());
      toast.success('Alert resolved');
      onDone();
      onClose();
    } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <Modal open={!!alert} onClose={onClose} title="Resolve alert">
      <form onSubmit={handleSubmit(submit)} noValidate>
        <p className="mb-3 text-sm text-gray-600">{alert?.title}</p>
        <Field id="notes" label="Resolution notes" error={errors.notes?.message}>
          <textarea id="notes" rows={4} className={`input ${errors.notes ? 'input-error' : ''}`} {...register('notes', { required: 'Add a short resolution note', minLength: { value: 3, message: 'At least 3 characters' } })} />
        </Field>
        <FormButtons onCancel={onClose} submitting={isSubmitting} label="Resolve" />
      </form>
    </Modal>
  );
}

export async function acknowledge(alert, done) {
  if (!confirmBox(`Acknowledge "${alert.title}"?`)) return;
  try { await api.acknowledgeAlert(alert.id); toast.success('Alert acknowledged'); done(); } catch (e) { toast.error(errMsg(e)); }
}

export default function Alerts() {
  const { user } = useAuth();
  const [status, setStatus] = useState('');
  const [severity, setSeverity] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [resolving, setResolving] = useState(null);

  const query = useMemo(() => ({ ...(status && { status }), ...(severity && { severity }) }), [status, severity]);
  const alerts = useFetch(() => api.alerts(query), [query], { live: true });
  const devices = useFetch(() => api.devices(), []);
  const deviceName = (id) => devices.data?.find((d) => d.id === id)?.name || `Device #${id}`;
  const canAct = can.operate(user);

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    const list = (alerts.data || []).filter((a) => !n || a.title.toLowerCase().includes(n) || a.message.toLowerCase().includes(n) || deviceName(a.device_id).toLowerCase().includes(n));
    const by = {
      newest: (a, b) => b.triggered_at.localeCompare(a.triggered_at),
      oldest: (a, b) => a.triggered_at.localeCompare(b.triggered_at),
      severity: (a, b) => SEV_ORDER[b.severity] - SEV_ORDER[a.severity],
    };
    return list.sort(by[sort]);
  }, [alerts.data, q, sort, devices.data]); // eslint-disable-line react-hooks/exhaustive-deps
  const pg = paginate(rows, page, SIZE);
  const reset = (fn) => (v) => { fn(v); setPage(1); };

  return (
    <>
      <PageHeader title="Alerts" />
      <div className="mb-3 flex flex-wrap gap-2">
        <input aria-label="Search" className="input w-full sm:w-64" placeholder="Search title, message or device" value={q} onChange={(e) => reset(setQ)(e.target.value)} />
        <select aria-label="Status" className="input w-auto" value={status} onChange={(e) => reset(setStatus)(e.target.value)}>
          <option value="">All statuses</option>
          {ALERT_STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
        </select>
        <select aria-label="Severity" className="input w-auto" value={severity} onChange={(e) => reset(setSeverity)(e.target.value)}>
          <option value="">All severities</option>
          {SEVERITIES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
        </select>
        <select aria-label="Sort" className="input w-auto" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="severity">Most severe first</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <Async state={alerts} isEmpty={() => rows.length === 0} empty={alerts.data?.length ? 'No alerts match your filters.' : 'No alerts.'}>
          {() => (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-sm">
                  <thead className="border-b border-gray-200 bg-gray-50">
                    <tr><th className="th">Severity</th><th className="th">Alert</th><th className="th">Device</th><th className="th">Status</th><th className="th">Triggered</th>{canAct && <th className="th">Actions</th>}</tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pg.rows.map((a) => (
                      <tr key={a.id}>
                        <td className="td"><StatusBadge kind="severity" value={a.severity} /></td>
                        <td className="td"><Link to={`/alerts/${a.id}`} className="text-blue-600 hover:underline">{a.title}</Link></td>
                        <td className="td">{deviceName(a.device_id)}</td>
                        <td className="td"><StatusBadge kind="alert" value={a.status} /></td>
                        <td className="td text-gray-500" title={fmtDateTime(a.triggered_at)}>{timeAgo(a.triggered_at)}</td>
                        {canAct && (
                          <td className="td">
                            <div className="flex gap-1">
                              {a.status === 'OPEN' && <button className="btn-light" onClick={() => acknowledge(a, alerts.refresh)}>Acknowledge</button>}
                              {a.status !== 'RESOLVED' && <button className="btn-light" onClick={() => setResolving(a)}>Resolve</button>}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={pg.page} pages={pg.pages} total={pg.total} onPage={setPage} />
            </>
          )}
        </Async>
      </div>

      {resolving && <ResolveModal alert={resolving} onClose={() => setResolving(null)} onDone={alerts.refresh} />}
    </>
  );
}
