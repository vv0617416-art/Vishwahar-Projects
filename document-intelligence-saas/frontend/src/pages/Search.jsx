import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, SlidersHorizontal } from 'lucide-react';
import { api } from '../lib/api';
import { escapeRegExp, fmtDay, useFetch } from '../lib/utils';
import { useWorkspace } from '../context/WorkspaceContext';
import RequireWorkspace from '../components/RequireWorkspace';
import { Button, Card, EmptyState, ErrorState, FileIcon, Highlight, LoadingBlock, PageHeader, Pagination, StatusBadge } from '../components/ui';

function SearchInner() {
  const { currentId, current } = useWorkspace();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const [input, setInput] = useState(q);
  const [showFilters, setShowFilters] = useState(false);
  const [f, setF] = useState({ collection_id: '', document_id: '', uploaded_from: '', uploaded_to: '' });
  const [page, setPage] = useState(1);
  const limit = 10;

  useEffect(() => setInput(q), [q]);
  useEffect(() => setPage(1), [q, f, currentId]);

  const cols = useFetch(() => api.get(`/workspaces/${currentId}/collections`).then((r) => r.data), [currentId]);
  const docs = useFetch(() => api.get('/documents', { params: { workspace_id: currentId, limit: 100 } }).then((r) => r.data.items), [currentId]);

  const results = useFetch(() => {
    const p = { q, workspace_id: currentId, page, limit };
    if (f.collection_id) p.collection_id = f.collection_id;
    if (f.document_id) p.document_id = f.document_id;
    if (f.uploaded_from) p.uploaded_from = `${f.uploaded_from}T00:00:00`;
    if (f.uploaded_to) p.uploaded_to = `${f.uploaded_to}T23:59:59`;
    return api.get('/search', { params: p }).then((r) => r.data);
  }, [q, currentId, page, JSON.stringify(f)], { enabled: !!q });

  const regex = useMemo(() => (q ? new RegExp(`(${escapeRegExp(q)})`, 'gi') : null), [q]);
  const submit = (e) => { e.preventDefault(); if (input.trim()) setParams({ q: input.trim() }); };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <>
      <PageHeader title="Search" subtitle={`Keyword search across documents in ${current?.name}. Results only include documents you can access.`} />
      <form onSubmit={submit} className="mb-4 flex gap-2" role="search">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
          <input className="input py-2.5 pl-9" placeholder="e.g. annual leave policy" aria-label="Search query" maxLength={200} value={input} onChange={(e) => setInput(e.target.value)} />
        </div>
        <Button type="submit">Search</Button>
        <Button type="button" variant="secondary" onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters}><SlidersHorizontal className="h-4 w-4" /> <span className="hidden sm:inline">Filters</span></Button>
      </form>

      {showFilters && (
        <Card className="mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div><label htmlFor="s-col" className="label">Collection</label>
            <select id="s-col" className="input" value={f.collection_id} onChange={set('collection_id')}><option value="">Any</option>{cols.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label htmlFor="s-doc" className="label">Document</label>
            <select id="s-doc" className="input" value={f.document_id} onChange={set('document_id')}><option value="">Any</option>{docs.data?.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}</select></div>
          <div><label htmlFor="s-from" className="label">Uploaded from</label><input id="s-from" type="date" className="input" value={f.uploaded_from} onChange={set('uploaded_from')} /></div>
          <div><label htmlFor="s-to" className="label">Uploaded to</label><input id="s-to" type="date" className="input" value={f.uploaded_to} onChange={set('uploaded_to')} /></div>
        </Card>
      )}

      {!q ? (
        <EmptyState icon={SearchIcon} title="Search your knowledge base" description="Type a word or phrase to find matching passages inside your documents." />
      ) : results.loading ? <LoadingBlock label="Searching…" /> : results.error ? <ErrorState message={results.error} onRetry={results.reload} /> :
        !results.data?.length ? (
          <EmptyState icon={SearchIcon} title={page > 1 ? 'No more results' : `No results for “${q}”`} description="Try different keywords or remove some filters." />
        ) : (
          <>
            <p className="mb-3 text-sm text-slate-500" aria-live="polite">Showing {results.data.length} result{results.data.length > 1 ? 's' : ''} for “{q}”</p>
            <ul className="space-y-3">
              {results.data.map((r) => (
                <li key={r.document_id}>
                  <Link to={`/documents/${r.document_id}?q=${encodeURIComponent(q)}`} className="card block p-4 transition hover:border-brand-500 hover:shadow">
                    <div className="flex items-center gap-3">
                      <FileIcon type={r.file_type} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-slate-900">{r.title}</p>
                        <p className="text-xs text-slate-500">{r.original_filename} · {fmtDay(r.uploaded_at)}</p>
                      </div>
                      <StatusBadge status={r.processing_status} />
                    </div>
                    <p className="mt-3 break-words rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-700"><Highlight text={r.snippet} regex={regex} /></p>
                  </Link>
                </li>
              ))}
            </ul>
            <Pagination page={page} limit={limit} hasNext={results.data.length === limit} onPage={setPage} />
          </>
        )}
    </>
  );
}

export default function SearchPage() {
  return <RequireWorkspace><SearchInner /></RequireWorkspace>;
}
