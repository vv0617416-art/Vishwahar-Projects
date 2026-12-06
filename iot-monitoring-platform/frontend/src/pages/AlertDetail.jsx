import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../lib/useFetch';
import { can, fmtDateTime, titleCase } from '../lib/utils';
import { Card, ErrorBox, Loading, StatusBadge } from '../components/ui';
import { ResolveModal, acknowledge } from './Alerts';

export default function AlertDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const alert = useFetch(() => api.alert(id), [id], { live: true });
  const devices = useFetch(() => api.devices(), []);
  const users = useFetch(() => api.users(), []);
  const a = alert.data;
  const rule = useFetch(() => (a?.rule_id ? api.rule(a.rule_id) : Promise.resolve(null)), [a?.rule_id]);
  const [resolving, setResolving] = useState(false);

  const deviceName = (did) => devices.data?.find((d) => d.id === did)?.name || `Device #${did}`;
  const who = (uid) => users.data?.find((u) => u.id === uid)?.name || (uid ? `user #${uid}` : 'someone');

  if (alert.error) return <div className="card"><ErrorBox message={alert.error} onRetry={alert.reload} /></div>;
  if (!a) return <Loading />;

  return (
    <>
      <Link to="/alerts" className="mb-3 inline-block text-sm text-blue-600 underline">&larr; All alerts</Link>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h1 className="text-xl font-semibold">{a.title}</h1>
        <StatusBadge kind="severity" value={a.severity} />
        <StatusBadge kind="alert" value={a.status} />
      </div>
      <p className="mb-4 text-sm">{a.message}</p>

      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <Card title="Triggering reading">
          <ul className="space-y-1 text-sm">
            <li>Value: <b>{a.triggering_value ?? '-'}</b></li>
            <li>Threshold: <b>{a.threshold_value ?? '-'}</b></li>
            <li>Device: <Link className="text-blue-600 underline" to={`/devices/${a.device_id}`}>{deviceName(a.device_id)}</Link></li>
            <li>Reading ID: {a.reading_id ?? '-'}</li>
          </ul>
        </Card>
        <Card title="Rule">
          {rule.data ? (
            <ul className="space-y-1 text-sm">
              <li>Name: {rule.data.name}</li>
              <li>Condition: {titleCase(rule.data.sensor_type)} {titleCase(rule.data.condition)} {rule.data.threshold_value ?? '-'}</li>
              <li>Must persist for: {rule.data.duration_seconds}s</li>
              <li>Applies to: {rule.data.device_id ? deviceName(rule.data.device_id) : 'All devices'}</li>
            </ul>
          ) : <p className="text-sm text-gray-500">{a.rule_id ? (rule.loading ? 'Loading...' : 'Rule details are not available.') : 'This alert was not raised by a rule.'}</p>}
        </Card>
      </div>

      <Card title="Status timeline" className="mb-4">
        <ol className="space-y-3 text-sm">
          <li><b>Triggered</b> - {fmtDateTime(a.triggered_at)}</li>
          {a.acknowledged_at && <li><b>Acknowledged</b> by {who(a.acknowledged_by)} - {fmtDateTime(a.acknowledged_at)}</li>}
          {a.resolved_at && (
            <li>
              <b>Resolved</b> by {who(a.resolved_by)} - {fmtDateTime(a.resolved_at)}
              {a.resolution_notes && <p className="mt-1 rounded bg-gray-50 p-2">{a.resolution_notes}</p>}
            </li>
          )}
        </ol>
      </Card>

      {can.operate(user) && a.status !== 'RESOLVED' && (
        <div className="flex gap-2">
          {a.status === 'OPEN' && <button className="btn-light" onClick={() => acknowledge(a, alert.refresh)}>Acknowledge</button>}
          <button className="btn-primary" onClick={() => setResolving(true)}>Resolve</button>
        </div>
      )}
      {resolving && <ResolveModal alert={a} onClose={() => setResolving(false)} onDone={alert.refresh} />}
    </>
  );
}
