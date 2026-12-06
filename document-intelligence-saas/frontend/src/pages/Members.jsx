import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Mail, Trash2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { fmtDay, useFetch } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';
import RequireWorkspace from '../components/RequireWorkspace';
import { Badge, Button, Card, ConfirmDialog, ErrorState, Field, LoadingBlock, PageHeader } from '../components/ui';

function MembersInner() {
  const { user } = useAuth();
  const { currentId, current, canManage } = useWorkspace();
  const base = `/workspaces/${currentId}`;
  const members = useFetch(() => api.get(`${base}/members`).then((r) => r.data), [currentId]);
  // Member records only carry user ids; admins can resolve names via /users (403 for others is ignored).
  const users = useFetch(() => api.get('/users').then((r) => r.data).catch(() => []), [currentId]);
  const [confirm, setConfirm] = useState(null); // {type:'remove'|'role', member, role?}
  const [busy, setBusy] = useState(false);
  const [sending, setSending] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues: { email: '', mode: 'invite' } });

  const nameOf = (m) => {
    if (m.user_id === user.id) return `${user.full_name} (you)`;
    const u = users.data?.find((x) => x.id === m.user_id);
    return u ? `${u.full_name} · ${u.email}` : `User #${m.user_id}`;
  };

  const invite = async ({ email, mode }) => {
    setSending(true);
    try {
      if (mode === 'invite') {
        await api.post(`${base}/invitations`, { email: email.trim(), role: 'member' });
        toast.success(`Invitation emailed to ${email}`);
      } else {
        await api.post(`${base}/members`, { email: email.trim(), role: 'member' });
        toast.success('Member added');
        members.reload(true);
      }
      reset({ email: '', mode });
    } catch (e) { toast.error(errMsg(e)); } finally { setSending(false); }
  };

  const doConfirm = async () => {
    setBusy(true);
    try {
      if (confirm.type === 'remove') { await api.delete(`${base}/members/${confirm.member.user_id}`); toast.success('Member removed'); }
      else { await api.patch(`${base}/members/${confirm.member.user_id}`, { role: confirm.role }); toast.success('Role updated'); }
      setConfirm(null); members.reload(true);
    } catch (e) { toast.error(errMsg(e)); setConfirm(null); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Members" subtitle={`People with access to ${current?.name}`} />
      {canManage && (
        <Card className="mb-6 p-5">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-900"><UserPlus className="h-4 w-4" /> Invite or add a member</h2>
          <form onSubmit={handleSubmit(invite)} className="flex flex-wrap items-start gap-3" noValidate>
            <div className="min-w-[220px] flex-1">
              <Field htmlFor="m-email" error={errors.email?.message}>
                <input id="m-email" type="email" aria-label="Email address" placeholder="colleague@company.com" className="input"
                  {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} />
              </Field>
            </div>
            <select className="input w-auto" aria-label="Method" {...register('mode')}>
              <option value="invite">Send email invitation</option>
              <option value="add">Add registered user now</option>
            </select>
            <Button type="submit" loading={sending}><Mail className="h-4 w-4" /> Submit</Button>
          </form>
          <p className="mt-2 text-xs text-slate-500">Invitations contain a token the invitee redeems under Workspaces → “Accept an invitation”.</p>
        </Card>
      )}

      {members.loading && !members.data ? <LoadingBlock /> : members.error ? <ErrorState message={members.error} onRetry={members.reload} /> : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-4 py-3">Member</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Joined</th>{canManage && <th className="px-4 py-3 text-right">Actions</th>}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {members.data.map((m) => {
                const isOwner = m.user_id === current.owner_id;
                return (
                  <tr key={m.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{nameOf(m)}</td>
                    <td className="px-4 py-3">
                      {canManage && !isOwner ? (
                        <select className="input w-auto py-1" aria-label={`Role for ${nameOf(m)}`} value={m.role}
                          onChange={(e) => e.target.value !== m.role && setConfirm({ type: 'role', member: m, role: e.target.value })}>
                          <option value="member">member</option><option value="owner">owner</option>
                        </select>
                      ) : <Badge>{m.role}</Badge>}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{fmtDay(m.joined_at)}</td>
                    {canManage && (
                      <td className="px-4 py-3 text-right">
                        {!isOwner && <Button variant="ghost" onClick={() => setConfirm({ type: 'remove', member: m })} aria-label={`Remove ${nameOf(m)}`}><Trash2 className="h-4 w-4 text-rose-600" /></Button>}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
      <ConfirmDialog
        open={!!confirm} onClose={() => setConfirm(null)} onConfirm={doConfirm} loading={busy}
        danger={confirm?.type === 'remove'} confirmLabel={confirm?.type === 'remove' ? 'Remove' : 'Change role'}
        title={confirm?.type === 'remove' ? 'Remove member?' : 'Change member role?'}
        message={confirm?.type === 'remove'
          ? `${confirm && nameOf(confirm.member)} will immediately lose access to every document in this workspace.`
          : `${confirm && nameOf(confirm.member)} will become “${confirm?.role}”. This changes what they can access and manage.`}
      />
    </>
  );
}

export default function Members() {
  return <RequireWorkspace><MembersInner /></RequireWorkspace>;
}
