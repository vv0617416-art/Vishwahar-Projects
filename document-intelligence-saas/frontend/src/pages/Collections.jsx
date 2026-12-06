import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { FolderOpen, Pencil, Plus, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { cn, useFetch } from '../lib/utils';
import { useWorkspace } from '../context/WorkspaceContext';
import RequireWorkspace from '../components/RequireWorkspace';
import { Button, Card, ConfirmDialog, EmptyState, ErrorState, Field, FileIcon, LoadingBlock, Modal, PageHeader, StatusBadge } from '../components/ui';

function CollectionForm({ open, initial, onClose, onSubmit }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ values: { name: initial?.name || '', description: initial?.description || '' } });
  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Edit collection' : 'New collection'}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>Save</Button></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field label="Name" htmlFor="c-name" error={errors.name?.message}>
          <input id="c-name" className="input" {...register('name', { required: 'Name is required', maxLength: { value: 150, message: 'Max 150 characters' } })} />
        </Field>
        <Field label="Description (optional)" htmlFor="c-desc">
          <textarea id="c-desc" rows={3} className="input" {...register('description')} />
        </Field>
      </form>
    </Modal>
  );
}

function CollectionsInner() {
  const { currentId, canManage } = useWorkspace();
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(null); // 'new' | collection
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [addId, setAddId] = useState('');
  const base = `/workspaces/${currentId}/collections`;

  const cols = useFetch(() => api.get(base).then((r) => r.data), [currentId]);
  const members = useFetch(() => api.get(`${base}/${selected}/documents`).then((r) => r.data), [selected, currentId], { enabled: !!selected });
  const allDocs = useFetch(() => api.get('/documents', { params: { workspace_id: currentId, limit: 100 } }).then((r) => r.data.items), [currentId]);

  useEffect(() => setSelected(null), [currentId]);
  useEffect(() => { if (!selected && cols.data?.length) setSelected(cols.data[0].id); }, [cols.data, selected]);

  const save = async (v) => {
    const body = { name: v.name.trim(), description: v.description?.trim() || null };
    try {
      if (form === 'new') { const { data } = await api.post(base, body); setSelected(data.id); toast.success('Collection created'); }
      else { await api.patch(`${base}/${form.id}`, body); toast.success('Collection updated'); }
      setForm(null); cols.reload(true);
    } catch (e) { toast.error(errMsg(e)); }
  };

  const remove = async () => {
    setBusy(true);
    try { await api.delete(`${base}/${del.id}`); toast.success('Collection deleted'); if (selected === del.id) setSelected(null); setDel(null); cols.reload(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  const addDoc = async () => {
    try { await api.post(`${base}/${selected}/documents`, { document_id: Number(addId) }); setAddId(''); toast.success('Document added'); members.reload(true); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const removeDoc = async (id) => {
    try { await api.delete(`${base}/${selected}/documents/${id}`); toast.success('Removed from collection'); members.reload(true); }
    catch (e) { toast.error(errMsg(e)); }
  };

  const sel = cols.data?.find((c) => c.id === selected);
  const available = (allDocs.data || []).filter((d) => !d.archived_at && !members.data?.some((m) => m.id === d.id));

  return (
    <>
      <PageHeader title="Collections" subtitle="Group related documents so you can search and ask questions within a set."
        actions={canManage && <Button onClick={() => setForm('new')}><Plus className="h-4 w-4" /> New collection</Button>} />
      {cols.loading && !cols.data ? <LoadingBlock /> : cols.error ? <ErrorState message={cols.error} onRetry={cols.reload} /> :
        !cols.data.length ? (
          <EmptyState icon={FolderOpen} title="No collections yet" description="Collections help you organise documents by topic, team or project."
            action={canManage && <Button onClick={() => setForm('new')}>Create collection</Button>} />
        ) : (
          <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
            <Card className="h-fit p-2">
              <ul className="space-y-0.5">
                {cols.data.map((c) => (
                  <li key={c.id}>
                    <button onClick={() => setSelected(c.id)} className={cn('flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm', c.id === selected ? 'bg-brand-50 font-medium text-brand-700' : 'text-slate-700 hover:bg-slate-100')}>
                      <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" /> <span className="truncate">{c.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-5">
              {sel && (
                <>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-semibold text-slate-900">{sel.name}</h2>
                      <p className="text-sm text-slate-500">{sel.description || 'No description'}</p>
                    </div>
                    {canManage && (
                      <div className="flex gap-1">
                        <Button variant="ghost" onClick={() => setForm(sel)} aria-label="Edit collection"><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" onClick={() => setDel(sel)} aria-label="Delete collection"><Trash2 className="h-4 w-4 text-rose-600" /></Button>
                      </div>
                    )}
                  </div>
                  {canManage && (
                    <div className="mb-4 flex gap-2">
                      <label htmlFor="add-doc" className="sr-only">Add a document</label>
                      <select id="add-doc" className="input" value={addId} onChange={(e) => setAddId(e.target.value)}>
                        <option value="">Add a document…</option>{available.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
                      </select>
                      <Button onClick={addDoc} disabled={!addId}>Add</Button>
                    </div>
                  )}
                  {members.loading && !members.data ? <LoadingBlock /> : members.error ? <ErrorState message={members.error} onRetry={members.reload} /> :
                    !members.data?.length ? <p className="py-8 text-center text-sm text-slate-500">This collection has no documents yet.</p> : (
                      <ul className="divide-y divide-slate-100">
                        {members.data.map((d) => (
                          <li key={d.id} className="flex items-center gap-3 py-3">
                            <FileIcon type={d.file_type} />
                            <Link to={`/documents/${d.id}`} className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900 hover:text-brand-600">{d.title}</Link>
                            <StatusBadge status={d.processing_status} />
                            {canManage && <button onClick={() => removeDoc(d.id)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600" aria-label={`Remove ${d.title} from collection`}><X className="h-4 w-4" /></button>}
                          </li>
                        ))}
                      </ul>
                    )}
                </>
              )}
            </Card>
          </div>
        )}
      <CollectionForm open={!!form} initial={form === 'new' ? null : form} onClose={() => setForm(null)} onSubmit={save} />
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} onConfirm={remove} loading={busy} danger confirmLabel="Delete" title="Delete collection?"
        message={`“${del?.name}” will be deleted. The documents inside it are not deleted.`} />
    </>
  );
}

export default function Collections() {
  return <RequireWorkspace><CollectionsInner /></RequireWorkspace>;
}
