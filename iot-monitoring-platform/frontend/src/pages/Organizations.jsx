import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { useFetch } from '../lib/useFetch';
import { Async, Badge, Field, FormButtons, Modal, PageHeader, confirmBox } from '../components/ui';

function OrgForm({ org, open, onClose, onSaved }) {
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm();
  useEffect(() => {
    if (open) reset(org ? { name: org.name, email: org.email, phone: org.phone || '', address: org.address || '' } : { name: '', email: '', phone: '', address: '' });
  }, [open, org, reset]);

  const submit = async (v) => {
    const body = { name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim() || null, address: v.address.trim() || null };
    try {
      if (org) await api.updateOrganization(org.id, body);
      else await api.createOrganization(body);
      toast.success(org ? 'Organization updated' : 'Organization created');
      onSaved();
      onClose();
    } catch (e) {
      if (e.response?.status === 409) setError('name', { message: errMsg(e) });
      toast.error(errMsg(e));
    }
  };
  const cls = (k) => `input ${errors[k] ? 'input-error' : ''}`;

  return (
    <Modal open={open} onClose={onClose} title={org ? 'Edit organization' : 'New organization'}>
      <form onSubmit={handleSubmit(submit)} className="space-y-3" noValidate>
        <Field id="o_name" label="Name" error={errors.name?.message}>
          <input id="o_name" className={cls('name')} {...register('name', { required: 'Enter a name', minLength: { value: 2, message: 'At least 2 characters' } })} />
        </Field>
        <Field id="o_email" label="Contact email" error={errors.email?.message}>
          <input id="o_email" type="email" className={cls('email')} {...register('email', { required: 'Enter an email', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
        </Field>
        <Field id="o_phone" label="Phone" error={errors.phone?.message}>
          <input id="o_phone" className={cls('phone')} {...register('phone', { maxLength: { value: 20, message: 'At most 20 characters' } })} />
        </Field>
        <Field id="o_addr" label="Address"><textarea id="o_addr" rows={2} className="input" {...register('address')} /></Field>
        <FormButtons onCancel={onClose} submitting={isSubmitting} label="Save organization" />
      </form>
    </Modal>
  );
}

export default function Organizations() {
  const orgs = useFetch(() => api.organizations(), []);
  const [form, setForm] = useState({ open: false, org: null });

  const deactivate = async (o) => {
    if (!confirmBox(`Deactivate ${o.name}?`)) return;
    try { await api.deactivateOrganization(o.id); toast.success('Organization deactivated'); orgs.refresh(); } catch (e) { toast.error(errMsg(e)); }
  };
  const reactivate = async (o) => {
    try { await api.updateOrganization(o.id, { is_active: true }); toast.success('Organization reactivated'); orgs.refresh(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <>
      <PageHeader title="Organizations" actions={<button className="btn-primary" onClick={() => setForm({ open: true, org: null })}>New organization</button>} />
      <div className="card overflow-hidden">
        <Async state={orgs} isEmpty={(d) => d.length === 0} empty="No organizations yet.">
          {(list) => (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="border-b border-gray-200 bg-gray-50"><tr><th className="th">Organization</th><th className="th">Contact</th><th className="th">Status</th><th className="th">Actions</th></tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {list.map((o) => (
                    <tr key={o.id}>
                      <td className="td">{o.name}{o.address && <p className="text-xs text-gray-500">{o.address}</p>}</td>
                      <td className="td">{o.email}{o.phone && <p className="text-xs text-gray-500">{o.phone}</p>}</td>
                      <td className="td"><Badge tone={o.is_active ? 'green' : 'gray'}>{o.is_active ? 'Active' : 'Inactive'}</Badge></td>
                      <td className="td">
                        <div className="flex gap-1">
                          <button className="btn-light" onClick={() => setForm({ open: true, org: o })}>Edit</button>
                          {o.is_active ? <button className="btn-light" onClick={() => deactivate(o)}>Deactivate</button> : <button className="btn-light" onClick={() => reactivate(o)}>Reactivate</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Async>
      </div>
      <OrgForm open={form.open} org={form.org} onClose={() => setForm({ open: false, org: null })} onSaved={orgs.refresh} />
    </>
  );
}
