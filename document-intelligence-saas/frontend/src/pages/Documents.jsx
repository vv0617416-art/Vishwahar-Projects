import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Archive, CheckCircle2, Eye, FolderPlus, LayoutGrid, List, Pencil, RotateCcw, Search as SearchIcon, Trash2, UploadCloud, XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { cn, fmtDate, formatBytes, store, useDebounced, useFetch } from '../lib/utils';
import { useWorkspace } from '../context/WorkspaceContext';
import RequireWorkspace from '../components/RequireWorkspace';
import {
  Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, Field, FileIcon, LoadingBlock, Modal, PageHeader, Pagination, Skeleton, StatusBadge,
} from '../components/ui';

const MAX_BYTES = 10 * 1024 * 1024;
const EXTS = ['pdf', 'docx', 'txt'];

function UploadZone({ workspaceId, onUploaded }) {
  const [drag, setDrag] = useState(false);
  const [queue, setQueue] = useState([]);
  const inputRef = useRef(null);
  const busy = useRef(false);

  const patch = (id, p) => setQueue((q) => q.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const uploadOne = async (item) => {
    const form = new FormData();
    form.append('file', item.file);
    try {
      await api.post('/documents/upload', form, {
        params: { workspace_id: workspaceId },
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 0,
        onUploadProgress: (e) => e.total && patch(item.id, { progress: Math.round((e.loaded / e.total) * 100) }),
      });
      patch(item.id, { progress: 100, state: 'done' });
      toast.success(`${item.file.name} uploaded — processing started`);
      onUploaded();
    } catch (e) {
      patch(item.id, { state: 'error', error: errMsg(e, 'Upload failed') });
      toast.error(`${item.file.name}: ${errMsg(e, 'Upload failed')}`);
    }
  };

  const addFiles = async (fileList) => {
    const items = [...fileList].map((file, i) => {
      const ext = file.name.split('.').pop().toLowerCase();
      let error = null;
      if (!EXTS.includes(ext)) error = 'Unsupported type. Use PDF, DOCX or TXT.';
      else if (file.size > MAX_BYTES) error = 'File is larger than 10 MB.';
      else if (file.size === 0) error = 'File is empty.';
      return { id: `${Date.now()}-${i}-${file.name}`, file, progress: 0, state: error ? 'error' : 'queued', error };
    });
    setQueue((q) => [...items, ...q].slice(0, 8));
    items.filter((i) => i.state === 'error').forEach((i) => toast.error(`${i.file.name}: ${i.error}`));
    if (busy.current) return;
    busy.current = true;
    for (const item of items.filter((i) => i.state === 'queued')) {
      patch(item.id, { state: 'uploading' });
      // sequential uploads keep progress readable and the server calm
      // eslint-disable-next-line no-await-in-loop
      await uploadOne(item);
    }
    busy.current = false;
  };

  return (
    <div className="mb-6">
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
        className={cn('flex flex-col items-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition',
          drag ? 'border-brand-500 bg-brand-50' : 'border-slate-300 bg-white')}
      >
        <UploadCloud className="mb-2 h-8 w-8 text-brand-600" aria-hidden="true" />
        <p className="text-sm font-medium text-slate-800">Drag & drop files here, or</p>
        <Button className="mt-2" onClick={() => inputRef.current?.click()}>Browse files</Button>
        <input ref={inputRef} type="file" multiple hidden accept=".pdf,.docx,.txt" aria-label="Choose files to upload"
          onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
        <p className="mt-2 text-xs text-slate-500">PDF, DOCX or TXT · up to 10 MB each</p>
      </div>
      {queue.length > 0 && (
        <ul className="mt-3 space-y-2" aria-live="polite">
          {queue.map((i) => (
            <li key={i.id} className="card flex items-center gap-3 p-3">
              {i.state === 'done' ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : i.state === 'error' ? <XCircle className="h-5 w-5 text-rose-500" /> : <FileIcon type={i.file.name.split('.').pop()} />}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{i.file.name} <span className="font-normal text-slate-400">· {formatBytes(i.file.size)}</span></p>
                {i.state === 'error' ? (
                  <p className="text-xs text-rose-600">{i.error}</p>
                ) : (
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={i.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Upload progress for ${i.file.name}`}>
                    <div className={cn('h-full rounded-full transition-all', i.state === 'done' ? 'bg-emerald-500' : 'bg-brand-600')} style={{ width: `${i.progress}%` }} />
                  </div>
                )}
              </div>
              <span className="text-xs text-slate-500">{i.state === 'done' ? 'Done' : i.state === 'error' ? '' : `${i.progress}%`}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RowActions({ doc, canManage, onAction }) {
  const btn = 'rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900';
  const archived = !!doc.archived_at;
  return (
    <div className="flex items-center gap-0.5">
      <Link to={`/documents/${doc.id}`} className={btn} aria-label={`View ${doc.title}`} title="View"><Eye className="h-4 w-4" /></Link>
      {canManage && (
        <>
          {doc.processing_status === 'FAILED' && !archived && (
            <button className={cn(btn, 'text-amber-600')} onClick={() => onAction('retry', doc)} aria-label={`Retry processing ${doc.title}`} title="Retry processing"><RotateCcw className="h-4 w-4" /></button>
          )}
          {!archived && <button className={btn} onClick={() => onAction('edit', doc)} aria-label={`Edit ${doc.title}`} title="Rename / tags"><Pencil className="h-4 w-4" /></button>}
          {!archived && <button className={btn} onClick={() => onAction('collection', doc)} aria-label={`Add ${doc.title} to a collection`} title="Add to collection"><FolderPlus className="h-4 w-4" /></button>}
          {!archived && <button className={btn} onClick={() => onAction('archive', doc)} aria-label={`Archive ${doc.title}`} title="Archive"><Archive className="h-4 w-4" /></button>}
          <button className={cn(btn, 'hover:text-rose-600')} onClick={() => onAction('delete', doc)} aria-label={`Delete ${doc.title}`} title="Delete"><Trash2 className="h-4 w-4" /></button>
        </>
      )}
    </div>
  );
}

const tagList = (t) => (t ? t.split(',').map((s) => s.trim()).filter(Boolean) : []);

function EditModal({ doc, onClose, onSaved }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    values: { title: doc?.title || '', tags: doc?.tags || '' },
  });
  const save = async (v) => {
    try {
      await api.patch(`/documents/${doc.id}`, { title: v.title.trim(), tags: v.tags.trim() || null });
      toast.success('Document updated');
      onSaved();
    } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <Modal open={!!doc} onClose={onClose} title="Edit document"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={handleSubmit(save)} loading={isSubmitting}>Save</Button></>}>
      <form onSubmit={handleSubmit(save)} className="space-y-4">
        <Field label="Title" htmlFor="e-title" error={errors.title?.message}>
          <input id="e-title" className="input" {...register('title', { required: 'Title is required', maxLength: { value: 255, message: 'Max 255 characters' } })} />
        </Field>
        <Field label="Tags" htmlFor="e-tags" hint="Comma separated, e.g. hr, policy, 2026">
          <input id="e-tags" className="input" {...register('tags', { maxLength: { value: 2000, message: 'Too long' } })} />
        </Field>
      </form>
    </Modal>
  );
}

function CollectionModal({ doc, workspaceId, onClose, onSaved }) {
  const [cid, setCid] = useState('');
  const [saving, setSaving] = useState(false);
  const cols = useFetch(() => api.get(`/workspaces/${workspaceId}/collections`).then((r) => r.data), [workspaceId], { enabled: !!doc });
  const add = async () => {
    setSaving(true);
    try {
      await api.post(`/workspaces/${workspaceId}/collections/${cid}/documents`, { document_id: doc.id });
      toast.success('Added to collection');
      onSaved();
    } catch (e) { toast.error(errMsg(e)); } finally { setSaving(false); }
  };
  return (
    <Modal open={!!doc} onClose={onClose} title="Add to collection"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={add} disabled={!cid} loading={saving}>Add</Button></>}>
      {cols.loading ? <LoadingBlock /> : cols.error ? <ErrorState message={cols.error} onRetry={cols.reload} /> :
        !cols.data?.length ? <p className="text-sm text-slate-600">No collections yet. Create one from the Collections page.</p> : (
          <Field label={`Collection for “${doc?.title}”`} htmlFor="c-sel">
            <select id="c-sel" className="input" value={cid} onChange={(e) => setCid(e.target.value)}>
              <option value="">Select a collection…</option>
              {cols.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
        )}
    </Modal>
  );
}

function DocumentsInner() {
  const { currentId, current, canManage } = useWorkspace();
  const [view, setView] = useState(store.get('docmind_view', 'grid'));
  const [searchInput, setSearchInput] = useState('');
  const search = useDebounced(searchInput);
  const [filters, setFilters] = useState({ file_type: '', processing_status: '', include_archived: false });
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const limit = 12;
  const [modal, setModal] = useState(null); // {type, doc}
  const [busy, setBusy] = useState(false);

  useEffect(() => setPage(1), [search, filters, currentId]);
  useEffect(() => store.set('docmind_view', view), [view]);

  const { data, loading, error, reload } = useFetch(() => {
    const params = { workspace_id: currentId, page, limit, include_archived: filters.include_archived };
    if (search) params.search = search;
    if (filters.file_type) params.file_type = filters.file_type;
    if (filters.processing_status) params.processing_status = filters.processing_status;
    return api.get('/documents', { params }).then((r) => r.data);
  }, [currentId, page, search, filters]);

  // Processing happens in the background, so poll while anything is still in flight.
  const inFlight = data?.items?.some((d) => ['UPLOADED', 'PROCESSING'].includes(d.processing_status));
  useEffect(() => {
    if (!inFlight) return undefined;
    const t = setInterval(() => reload(true), 3000);
    return () => clearInterval(t);
  }, [inFlight, reload]);

  const items = [...(data?.items || [])].sort((a, b) => {
    if (sort === 'name') return a.title.localeCompare(b.title);
    if (sort === 'size') return b.file_size - a.file_size;
    if (sort === 'oldest') return new Date(a.uploaded_at) - new Date(b.uploaded_at);
    return new Date(b.uploaded_at) - new Date(a.uploaded_at);
  });

  const close = () => setModal(null);
  const onAction = async (type, doc) => {
    if (type === 'retry') {
      try {
        await api.post(`/documents/${doc.id}/retry`);
        toast.success('Reprocessing started');
        reload(true);
      } catch (e) { toast.error(errMsg(e)); }
    } else setModal({ type, doc });
  };

  const confirm = async () => {
    const { type, doc } = modal;
    setBusy(true);
    try {
      if (type === 'delete') await api.delete(`/documents/${doc.id}`);
      if (type === 'archive') await api.patch(`/documents/${doc.id}/archive`);
      toast.success(type === 'delete' ? 'Document deleted' : 'Document archived');
      close();
      reload();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  const Tags = ({ doc }) => tagList(doc.tags).slice(0, 3).map((t) => <Badge key={t}>{t}</Badge>);

  return (
    <>
      <PageHeader title="Documents" subtitle={`Library for ${current?.name}`} />
      <UploadZone workspaceId={currentId} onUploaded={() => reload(true)} />

      <Card className="mb-4 flex flex-wrap items-end gap-3 p-4">
        <div className="min-w-[200px] flex-1">
          <label htmlFor="doc-search" className="label">Search titles & content</label>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
            <input id="doc-search" className="input pl-9" placeholder="Search documents…" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
          </div>
        </div>
        <div>
          <label htmlFor="f-type" className="label">Type</label>
          <select id="f-type" className="input" value={filters.file_type} onChange={(e) => setFilters({ ...filters, file_type: e.target.value })}>
            <option value="">All</option><option value="pdf">PDF</option><option value="docx">DOCX</option><option value="txt">TXT</option>
          </select>
        </div>
        <div>
          <label htmlFor="f-status" className="label">Status</label>
          <select id="f-status" className="input" value={filters.processing_status} onChange={(e) => setFilters({ ...filters, processing_status: e.target.value })}>
            <option value="">All</option>
            {['UPLOADED', 'PROCESSING', 'COMPLETED', 'FAILED'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="f-sort" className="label">Sort (this page)</label>
          <select id="f-sort" className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name A–Z</option><option value="size">Largest first</option>
          </select>
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm text-slate-700">
          <input type="checkbox" className="h-4 w-4 rounded border-slate-300" checked={filters.include_archived} onChange={(e) => setFilters({ ...filters, include_archived: e.target.checked })} />
          Show archived
        </label>
        <div className="flex rounded-lg border border-slate-300 bg-white p-0.5" role="group" aria-label="View mode">
          {[['grid', LayoutGrid, 'Grid view'], ['table', List, 'Table view']].map(([v, Icon, label]) => (
            <button key={v} onClick={() => setView(v)} aria-label={label} aria-pressed={view === v}
              className={cn('rounded-md p-1.5', view === v ? 'bg-brand-600 text-white' : 'text-slate-500 hover:bg-slate-100')}><Icon className="h-4 w-4" /></button>
          ))}
        </div>
      </Card>

      {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-40" />)}</div>
      ) : items.length === 0 ? (
        <EmptyState title="No documents found" description={search || filters.file_type || filters.processing_status ? 'Try clearing your filters.' : 'Upload your first document using the area above.'} />
      ) : view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((d) => (
            <Card key={d.id} className={cn('flex flex-col p-4', d.archived_at && 'opacity-70')}>
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-slate-50 p-2"><FileIcon type={d.file_type} className="h-7 w-7" /></div>
                <div className="min-w-0 flex-1">
                  <Link to={`/documents/${d.id}`} className="block truncate font-medium text-slate-900 hover:text-brand-600">{d.title}</Link>
                  <p className="text-xs text-slate-500">{d.file_type.toUpperCase()} · {formatBytes(d.file_size)}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <StatusBadge status={d.processing_status} />{d.archived_at && <Badge className="bg-slate-100 text-slate-600">Archived</Badge>}<Tags doc={d} />
              </div>
              {d.processing_status === 'FAILED' && d.error_details && <p className="mt-2 line-clamp-2 text-xs text-rose-600">{d.error_details}</p>}
              <div className="mt-auto flex items-center justify-between pt-4">
                <span className="text-xs text-slate-500">{fmtDate(d.uploaded_at)}</span>
                <RowActions doc={d} canManage={canManage} onAction={onAction} />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Size</th><th className="px-4 py-3">Uploaded</th><th className="px-4 py-3 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((d) => (
                <tr key={d.id} className={cn('hover:bg-slate-50', d.archived_at && 'opacity-70')}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <FileIcon type={d.file_type} />
                      <div className="min-w-0">
                        <Link to={`/documents/${d.id}`} className="block max-w-xs truncate font-medium text-slate-900 hover:text-brand-600">{d.title}</Link>
                        <div className="mt-0.5 flex gap-1"><Tags doc={d} /></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={d.processing_status} /></td>
                  <td className="px-4 py-3 text-slate-600">{formatBytes(d.file_size)}</td>
                  <td className="px-4 py-3 text-slate-600">{fmtDate(d.uploaded_at)}</td>
                  <td className="px-4 py-3"><div className="flex justify-end"><RowActions doc={d} canManage={canManage} onAction={onAction} /></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {data && data.total > 0 && <Pagination page={page} limit={limit} total={data.total} onPage={setPage} />}

      <EditModal doc={modal?.type === 'edit' ? modal.doc : null} onClose={close} onSaved={() => { close(); reload(true); }} />
      <CollectionModal doc={modal?.type === 'collection' ? modal.doc : null} workspaceId={currentId} onClose={close} onSaved={close} />
      <ConfirmDialog
        open={modal?.type === 'delete' || modal?.type === 'archive'} onClose={close} loading={busy} onConfirm={confirm}
        danger={modal?.type === 'delete'} confirmLabel={modal?.type === 'delete' ? 'Delete' : 'Archive'}
        title={modal?.type === 'delete' ? 'Delete document?' : 'Archive document?'}
        message={modal?.type === 'delete'
          ? `“${modal?.doc?.title}” and its extracted text will be permanently removed. This cannot be undone.`
          : `“${modal?.doc?.title}” will be hidden from the library and excluded from AI answers.`}
      />
    </>
  );
}

export default function Documents() {
  return <RequireWorkspace><DocumentsInner /></RequireWorkspace>;
}
