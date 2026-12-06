import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../lib/useFetch';
import { SEVERITIES, can, titleCase } from '../lib/utils';
import { Async, Badge, Field, FormButtons, Modal, PageHeader, StatusBadge } from '../components/ui';

const SENSOR_TYPES = ['TEMPERATURE', 'HUMIDITY', 'VIBRATION', 'BATTERY', 'NO_READING'];
const CONDITIONS = [['GREATER_THAN', 'is greater than'], ['LESS_THAN', 'is less than'], ['EQUAL_TO', 'equals']];

function RuleForm({ open, onClose, onSaved }) {
  const { user } = useAuth();
  const orgs = useFetch(() => api.organizations(), []);
  const devices = useFetch(() => api.devices(), []);
  const sites = useFetch(() => api.sites(), []);
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm();
  const sensor = watch('sensor_type');
  const orgId = watch('organization_id');

  useEffect(() => {
    if (open) reset({ name: '', description: '', organization_id: user.organization_id ? String(user.organization_id) : '', device_id: '', sensor_type: 'TEMPERATURE', condition: 'GREATER_THAN', threshold_value: '', duration_seconds: 0, severity: 'MEDIUM' });
  }, [open, reset, user.organization_id]);

  const orgDevices = (devices.data || []).filter((d) => d.is_active && sites.data?.find((s) => s.id === d.site_id)?.organization_id === Number(orgId));

  const submit = async (v) => {
    const noReading = v.sensor_type === 'NO_READING';
    try {
      await api.createRule({
        name: v.name.trim(), description: v.description.trim() || null, organization_id: Number(v.organization_id),
        device_id: v.device_id ? Number(v.device_id) : null, sensor_type: v.sensor_type,
        condition: noReading ? 'GREATER_THAN' : v.condition, threshold_value: noReading || v.threshold_value === '' ? null : Number(v.threshold_value),
        duration_seconds: Number(v.duration_seconds) || 0, severity: v.severity,
      });
      toast.success('Alert rule created');
      onSaved();
      onClose();
    } catch (e) { toast.error(errMsg(e)); }
  };
  const cls = (k) => `input ${errors[k] ? 'input-error' : ''}`;

  return (
    <Modal open={open} onClose={onClose} title="New alert rule">
      <form onSubmit={handleSubmit(submit)} className="space-y-3" noValidate>
        <Field id="r_name" label="Rule name" error={errors.name?.message}>
          <input id="r_name" className={cls('name')} {...register('name', { required: 'Enter a rule name', minLength: { value: 2, message: 'At least 2 characters' } })} />
        </Field>
        <Field id="r_org" label="Organization" error={errors.organization_id?.message}>
          <select id="r_org" className={cls('organization_id')} {...register('organization_id', { required: 'Choose an organization' })}>
            <option value="">Select</option>
            {(orgs.data || []).filter((o) => o.is_active).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </Field>
        <Field id="r_device" label="Applies to">
          <select id="r_device" className="input" {...register('device_id')}>
            <option value="">All devices in the organization</option>
            {orgDevices.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="r_sensor" label="Sensor">
            <select id="r_sensor" className="input" {...register('sensor_type')}>{SENSOR_TYPES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</select>
          </Field>
          <Field id="r_sev" label="Severity">
            <select id="r_sev" className="input" {...register('severity')}>{SEVERITIES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</select>
          </Field>
          {sensor !== 'NO_READING' && (
            <>
              <Field id="r_cond" label="Condition">
                <select id="r_cond" className="input" {...register('condition')}>{CONDITIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              </Field>
              <Field id="r_thr" label="Threshold" error={errors.threshold_value?.message}>
                <input id="r_thr" type="number" step="any" className={cls('threshold_value')} {...register('threshold_value', { required: 'Enter a threshold' })} />
              </Field>
            </>
          )}
          <Field id="r_dur" label={sensor === 'NO_READING' ? 'Allowed silence (seconds)' : 'Must persist for (seconds)'} error={errors.duration_seconds?.message}>
            <input id="r_dur" type="number" className={cls('duration_seconds')} {...register('duration_seconds', { min: { value: 0, message: 'Cannot be negative' }, validate: (v) => sensor !== 'NO_READING' || Number(v) > 0 || 'Enter how long silence is allowed' })} />
          </Field>
        </div>
        <Field id="r_desc" label="Description (optional)"><textarea id="r_desc" rows={2} className="input" {...register('description')} /></Field>
        <FormButtons onCancel={onClose} submitting={isSubmitting} label="Create rule" />
      </form>
    </Modal>
  );
}

export default function AlertRules() {
  const { user } = useAuth();
  const rules = useFetch(() => api.rules(), []);
  const devices = useFetch(() => api.devices(), []);
  const [open, setOpen] = useState(false);
  const admin = can.manage(user);
  const dev = (id) => devices.data?.find((d) => d.id === id)?.name || `Device #${id}`;

  const toggle = async (r) => {
    try { await api.updateRule(r.id, { is_active: !r.is_active }); toast.success(r.is_active ? 'Rule disabled' : 'Rule enabled'); rules.refresh(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <>
      <PageHeader title="Alert rules" actions={admin && <button className="btn-primary" onClick={() => setOpen(true)}>New rule</button>} />
      <div className="card overflow-hidden">
        <Async state={rules} isEmpty={(d) => d.length === 0} empty="No alert rules yet.">
          {(list) => (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="border-b border-gray-200 bg-gray-50"><tr><th className="th">Rule</th><th className="th">Condition</th><th className="th">Applies to</th><th className="th">Severity</th><th className="th">Persist</th><th className="th">State</th></tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {list.map((r) => (
                    <tr key={r.id}>
                      <td className="td">{r.name}</td>
                      <td className="td">{r.sensor_type === 'NO_READING' ? 'No reading received' : `${titleCase(r.sensor_type)} ${CONDITIONS.find((c) => c[0] === r.condition)?.[1]} ${r.threshold_value ?? '-'}`}</td>
                      <td className="td">{r.device_id ? dev(r.device_id) : 'All devices'}</td>
                      <td className="td"><StatusBadge kind="severity" value={r.severity} /></td>
                      <td className="td">{r.duration_seconds}s</td>
                      <td className="td">
                        <Badge tone={r.is_active ? 'green' : 'gray'}>{r.is_active ? 'Enabled' : 'Disabled'}</Badge>
                        {admin && <button className="btn-light ml-2" onClick={() => toggle(r)}>{r.is_active ? 'Disable' : 'Enable'}</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Async>
      </div>
      <RuleForm open={open} onClose={() => setOpen(false)} onSaved={rules.refresh} />
    </>
  );
}
