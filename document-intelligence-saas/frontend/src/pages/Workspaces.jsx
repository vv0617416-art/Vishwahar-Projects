import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Building2, Check, KeyRound, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { fmtDay } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { Badge, Button, Card, EmptyState, Field, LoadingBlock, Modal, PageHeader } from '../components/ui';

export default function Workspaces() {
  const { user } = useAuth();
  const { workspaces, currentId, select, refresh, loading } = useWorkspace();
  const [open, setOpen] = useState(false);
  const create = useForm();
  const accept = useForm();

  const onCreate = async (v) => {
    try {
      const { data } = await api.post('/workspaces', { name: v.name.trim(), description: v.description?.trim() || null });
      await refresh(); select(data.id);
      toast.success('Workspace created'); setOpen(false); create.reset();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const onAccept = async ({ token }) => {
    try {
      const { data } = await api.post('/workspaces/invitations/accept', { token: token.trim() });
      await refresh(); select(data.workspace_id);
      toast.success('Invitation accepted — you have joined the workspace'); accept.reset();
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <>
      <PageHeader title="Workspaces" subtitle="Each workspace has its own documents, collections and members."
        actions={<Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New workspace</Button>} />
      {loading ? <LoadingBlock /> : !workspaces.length ? (
        <EmptyState icon={Building2} title="No workspaces yet" description="Create a workspace to start uploading documents." action={<Button onClick={() => setOpen(true)}>Create workspace</Button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((w) => (
            <Card key={w.id} className="flex flex-col p-5">
              <div className="mb-2 flex items-center justify-between">
                <div className="rounded-lg bg-brand-50 p-2 text-brand-600"><Building2 className="h-5 w-5" aria-hidden="true" /></div>
                <Badge>{w.owner_id === user.id ? 'Owner' : 'Member'}</Badge>
              </div>
              <h2 className="font-semibold text-slate-900">{w.name}</h2>
              <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">{w.description || 'No description'}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs text-slate-400">Created {fmtDay(w.created_at)}</span>
                {w.id === currentId
                  ? <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600"><Check className="h-4 w-4" /> Active</span>
                  : <Button variant="secondary" onClick={() => select(w.id)}>Switch</Button>}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Card className="mt-8 p-5">
        <h2 className="mb-1 flex items-center gap-2 font-semibold text-slate-900"><KeyRound className="h-4 w-4" /> Accept an invitation</h2>
        <p className="mb-3 text-sm text-slate-500">Paste the invitation token from your email (you must be signed in with the invited address).</p>
        <form onSubmit={accept.handleSubmit(onAccept)} className="flex flex-wrap items-start gap-2">
          <div className="min-w-[240px] flex-1">
            <Field error={accept.formState.errors.token?.message}>
              <input className="input" aria-label="Invitation token" placeholder="Invitation token" {...accept.register('token', { required: 'Token is required' })} />
            </Field>
          </div>
          <Button type="submit" loading={accept.formState.isSubmitting}>Join workspace</Button>
        </form>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="New workspace"
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={create.handleSubmit(onCreate)} loading={create.formState.isSubmitting}>Create</Button></>}>
        <form onSubmit={create.handleSubmit(onCreate)} className="space-y-4">
          <Field label="Name" htmlFor="w-name" error={create.formState.errors.name?.message}>
            <input id="w-name" className="input" {...create.register('name', { required: 'Name is required', minLength: { value: 2, message: 'At least 2 characters' }, maxLength: { value: 150, message: 'Max 150 characters' } })} />
          </Field>
          <Field label="Description (optional)" htmlFor="w-desc"><textarea id="w-desc" rows={3} className="input" {...create.register('description')} /></Field>
        </form>
      </Modal>
    </>
  );
}
