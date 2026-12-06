import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useFetch } from '../lib/useFetch';
import { Async, Field, FormButtons, Modal, PageHeader, confirmBox } from '../components/ui';

function SiteForm({ site, open, onClose, onSaved }) {
  const { user } = useAuth();
  const orgs = useFetch(() => api.organizations(), []);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();
  useEffect(() => {
    if (open) reset(site
      ? { name: site.name, location: site.location, description: site.description || '', organization_id: String(site.organization_id) }
      : { name: '', location: '', description: '', organization_id: user.organization_id ? String(user.organization_id) : '' });
  }, [open, site, reset, user.organization_id]);

  const submit = async (v) => {
    const body = { name: v.name.trim(), location: v.location.trim(), description: v.description.trim() || null };
    try {
      if (site) await api.updateSite(site.id, body);
      else await api.createSite({ ...body, organization_id: Number(v.organization_id) });
      toast.success(site ? 'Site updated' : 'Site created');
      onSaved();
      onClose();
    } catch (e) { toast.error(errMsg(e)); }
  };
  const cls = (k) => `input ${errors[k] ? 'input-error' : ''}`;

  return (
    <Modal open={open} onClose={onClose} title={site ? 'Edit site' : 'New site'}>
      <form onSubmit={handleSubmit(submit)} className="space-y-3" noValidate>
        <Field id="s_name" label="Site name" error={errors.name?.message}>
          <input id="s_name" className={cls('name')} {...register('name', { required: 'Enter a site name', minLength: { value: 2, message: 'At least 2 characters' } })} />
        </Field>
        <Field id="s_loc" label="Location" error={errors.location?.message}>
          <input id="s_loc" className={cls('location')} {...register('location', { required: 'Enter a location', minLength: { value: 2, message: 'At least 2 characters' } })} />
        </Field>
        {!site && (
          <Field id="s_org" label="Organization" error={errors.organization_id?.message}>
            <select id="s_org" className={cls('organization_id')} {...register('organization_id', { required: 'Choose an organization' })}>
              <option value="">Select</option>
              {(orgs.data || []).filter((o) => o.is_active).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </Field>
        )}
        <Field id="s_desc" label="Description (optional)"><textarea id="s_desc" rows={3} className="input" {...register('description')} /></Field>
        <FormButtons onCancel={onClose} submitting={isSubmitting} label="Save site" />
      </form>
    </Modal>
  );
}

export default function Sites() {
  const sites = useFetch(() => api.sites(), []);
  const orgs = useFetch(() => api.organizations(), []);
  const [form, setForm] = useState({ open: false, site: null });
  const org = (id) => orgs.data?.find((o) => o.id === id)?.name || '-';

  const remove = async (s) => {
    if (!confirmBox(`Delete site "${s.name}"? Sites that still contain devices cannot be deleted.`)) return;
    try { await api.deleteSite(s.id); toast.success('Site deleted'); sites.refresh(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <>
      <PageHeader title="Sites" actions={<button className="btn-primary" onClick={() => setForm({ open: true, site: null })}>New site</button>} />
      <div className="card overflow-hidden">
        <Async state={sites} isEmpty={(d) => d.length === 0} empty="No sites yet. Devices must be assigned to a site, so create one first.">
          {(list) => (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="border-b border-gray-200 bg-gray-50"><tr><th className="th">Site</th><th className="th">Location</th><th className="th">Organization</th><th className="th">Actions</th></tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {list.map((s) => (
                    <tr key={s.id}>
                      <td className="td">{s.name}{s.description && <p className="text-xs text-gray-500">{s.description}</p>}</td>
                      <td className="td">{s.location}</td>
                      <td className="td">{org(s.organization_id)}</td>
                      <td className="td"><div className="flex gap-1"><button className="btn-light" onClick={() => setForm({ open: true, site: s })}>Edit</button><button className="btn-light" onClick={() => remove(s)}>Delete</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Async>
      </div>
      <SiteForm open={form.open} site={form.site} onClose={() => setForm({ open: false, site: null })} onSaved={sites.refresh} />
    </>
  );
}
