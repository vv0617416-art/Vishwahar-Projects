import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { useFetch } from '../lib/useFetch';
import { PRIORITIES, titleCase, todayStr } from '../lib/utils';
import { Field, FormButtons, Modal } from './ui';

/** Create a maintenance task. Pass `device` to lock the device. */
export default function TaskForm({ open, onClose, device, defaults = {}, onSaved }) {
  const devices = useFetch(() => api.devices(), []);
  const sites = useFetch(() => api.sites(), []);
  const users = useFetch(() => api.users(), []);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  useEffect(() => {
    if (open) {
      reset({ device_id: device ? String(device.id) : '', title: '', description: '', priority: 'MEDIUM', assigned_to: '', due_date: '', ...defaults });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, device]);

  const submit = async (v) => {
    const dev = (devices.data || []).find((d) => String(d.id) === String(v.device_id)) || device;
    const site = (sites.data || []).find((s) => s.id === dev?.site_id);
    if (!site) return toast.error('Could not find the organization for this device. Reload and try again.');
    try {
      const saved = await api.createTask({
        organization_id: site.organization_id,
        device_id: Number(v.device_id),
        title: v.title.trim(),
        description: v.description.trim() || null,
        priority: v.priority,
        assigned_to: v.assigned_to ? Number(v.assigned_to) : null,
        due_date: v.due_date || null,
      });
      toast.success('Maintenance task created');
      onSaved?.(saved);
      onClose();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const cls = (k) => `input ${errors[k] ? 'input-error' : ''}`;
  const assignable = (users.data || []).filter((u) => u.is_active && u.role !== 'Viewer');

  return (
    <Modal open={open} onClose={onClose} title="New maintenance task">
      <form onSubmit={handleSubmit(submit)} className="space-y-3" noValidate>
        <Field id="t_device" label="Device" error={errors.device_id?.message}>
          <select id="t_device" className={cls('device_id')} disabled={!!device} {...register('device_id', { required: 'Choose a device' })}>
            <option value="">Select a device</option>
            {(device ? [device] : (devices.data || []).filter((d) => d.is_active)).map((d) => <option key={d.id} value={d.id}>{d.name} ({d.device_code})</option>)}
          </select>
        </Field>
        <Field id="t_title" label="Title" error={errors.title?.message}>
          <input id="t_title" className={cls('title')} {...register('title', { required: 'Enter a title', minLength: { value: 2, message: 'At least 2 characters' } })} />
        </Field>
        <Field id="t_desc" label="Description">
          <textarea id="t_desc" rows={3} className="input" {...register('description')} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field id="t_priority" label="Priority">
            <select id="t_priority" className="input" {...register('priority')}>{PRIORITIES.map((p) => <option key={p} value={p}>{titleCase(p)}</option>)}</select>
          </Field>
          <Field id="t_due" label="Due date" error={errors.due_date?.message}>
            <input id="t_due" type="date" min={todayStr()} className={cls('due_date')} {...register('due_date', { validate: (v) => !v || v >= todayStr() || 'Cannot be in the past' })} />
          </Field>
        </div>
        <Field id="t_assignee" label="Assign to">
          <select id="t_assignee" className="input" {...register('assigned_to')}>
            <option value="">Unassigned</option>
            {assignable.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
          </select>
        </Field>
        <FormButtons onCancel={onClose} submitting={isSubmitting} label="Create task" />
      </form>
    </Modal>
  );
}
