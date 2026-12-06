import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { useFetch } from '../lib/useFetch';
import { todayStr } from '../lib/utils';
import { Field, FormButtons, Modal } from './ui';

const toNum = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
const RANGE_FIELDS = ['temperature_min', 'temperature_max', 'humidity_min', 'humidity_max', 'vibration_max', 'battery_min'];

const blank = {
  device_code: '', name: '', device_type: '', location: '', site_id: '', installation_date: todayStr(), reporting_interval_seconds: 60,
  temperature_min: '', temperature_max: '', humidity_min: '', humidity_max: '', vibration_max: '', battery_min: '',
};

/** Register a device, or edit one when `device` is passed. */
export default function DeviceForm({ open, onClose, device, onSaved }) {
  const editing = !!device;
  const sites = useFetch(() => api.sites(), []);
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({ defaultValues: blank });

  useEffect(() => {
    if (!open) return;
    reset(device ? { ...blank, ...Object.fromEntries(Object.entries(device).map(([k, v]) => [k, v ?? ''])) } : blank);
  }, [open, device, reset]);

  const submit = async (v) => {
    const body = {
      name: v.name.trim(), device_type: v.device_type.trim(), location: v.location.trim(),
      site_id: Number(v.site_id), installation_date: v.installation_date,
      reporting_interval_seconds: Number(v.reporting_interval_seconds),
    };
    RANGE_FIELDS.forEach((k) => (body[k] = toNum(v[k])));
    try {
      const saved = editing ? await api.updateDevice(device.id, body) : await api.createDevice({ ...body, device_code: v.device_code.trim() });
      toast.success(editing ? 'Device updated' : 'Device registered');
      onSaved?.(saved);
      onClose();
    } catch (e) {
      if (e.response?.status === 409) setError('device_code', { message: errMsg(e) });
      toast.error(errMsg(e));
    }
  };

  const cls = (k) => `input ${errors[k] ? 'input-error' : ''}`;
  const required = (msg) => ({ required: msg, minLength: { value: 2, message: 'At least 2 characters' } });

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit device' : 'Register device'}>
      <form onSubmit={handleSubmit(submit)} className="space-y-3" noValidate>
        <Field id="device_code" label="Device code" error={errors.device_code?.message}>
          <input id="device_code" className={cls('device_code')} disabled={editing} {...register('device_code', editing ? {} : required('Enter a unique device code'))} />
        </Field>
        <Field id="name" label="Name" error={errors.name?.message}>
          <input id="name" className={cls('name')} {...register('name', required('Enter a name'))} />
        </Field>
        <Field id="device_type" label="Type" error={errors.device_type?.message}>
          <input id="device_type" className={cls('device_type')} {...register('device_type', required('Enter a device type'))} />
        </Field>
        <Field id="site_id" label="Site" error={errors.site_id?.message}>
          <select id="site_id" className={cls('site_id')} {...register('site_id', { required: 'Choose a site' })}>
            <option value="">Select a site</option>
            {(sites.data || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
        <Field id="location" label="Location" error={errors.location?.message}>
          <input id="location" className={cls('location')} {...register('location', required('Enter a location'))} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="installation_date" label="Installation date" error={errors.installation_date?.message}>
            <input id="installation_date" type="date" max={todayStr()} className={cls('installation_date')} {...register('installation_date', { required: 'Choose a date', validate: (v) => v <= todayStr() || 'Cannot be in the future' })} />
          </Field>
          <Field id="reporting_interval_seconds" label="Reporting interval (s)" error={errors.reporting_interval_seconds?.message}>
            <input id="reporting_interval_seconds" type="number" className={cls('reporting_interval_seconds')} {...register('reporting_interval_seconds', { required: 'Enter an interval', min: { value: 1, message: 'At least 1' } })} />
          </Field>
        </div>
        <p className="pt-1 text-sm font-medium">Expected sensor ranges (optional)</p>
        <div className="grid grid-cols-2 gap-3">
          <Field id="temperature_min" label="Temp min (°C)"><input id="temperature_min" type="number" step="any" className="input" {...register('temperature_min')} /></Field>
          <Field id="temperature_max" label="Temp max (°C)"><input id="temperature_max" type="number" step="any" className="input" {...register('temperature_max')} /></Field>
          <Field id="humidity_min" label="Humidity min (%)"><input id="humidity_min" type="number" step="any" className="input" {...register('humidity_min')} /></Field>
          <Field id="humidity_max" label="Humidity max (%)"><input id="humidity_max" type="number" step="any" className="input" {...register('humidity_max')} /></Field>
          <Field id="vibration_max" label="Vibration max (mm/s)"><input id="vibration_max" type="number" step="any" className="input" {...register('vibration_max')} /></Field>
          <Field id="battery_min" label="Battery min (%)"><input id="battery_min" type="number" step="any" className="input" {...register('battery_min')} /></Field>
        </div>
        <FormButtons onCancel={onClose} submitting={isSubmitting} label={editing ? 'Save changes' : 'Register'} />
      </form>
    </Modal>
  );
}
