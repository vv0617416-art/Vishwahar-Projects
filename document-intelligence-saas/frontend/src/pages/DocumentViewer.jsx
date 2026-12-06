import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ChevronDown, ChevronUp, History, MessageSquare, RotateCcw, Search as SearchIcon } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { escapeRegExp, fmtDate, formatBytes, pushRecent, useFetch } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { Badge, Button, Card, ErrorState, FileIcon, LoadingBlock, StatusBadge } from '../components/ui';

/** Build a tolerant regex from a source excerpt: first ~14 words, any whitespace between them. */
function excerptRegex(excerpt) {
  const words = excerpt.replace(/[…]+/g, ' ').trim().split(/\s+/).slice(0, 14).map(escapeRegExp);
  return words.length ? new RegExp(`(${words.join('\\s+')})`, 'i') : null;
}

export default function DocumentViewer() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const { canManage } = useWorkspace();
  const initialTerm = params.get('q') || '';
  const excerpt = params.get('excerpt') || '';
  const [term, setTerm] = useState(initialTerm);
  const [active, setActive] = useState(0);
  const textRef = useRef(null);

  const doc = useFetch(() => api.get(`/documents/${id}`).then((r) => r.data), [id]);
  const history = useFetch(() => api.get(`/documents/${id}/history`).then((r) => r.data), [id]);

  const d = doc.data;
  const inFlight = d && ['UPLOADED', 'PROCESSING'].includes(d.processing_status);
  useEffect(() => {
    if (!inFlight) return undefined;
    const t = setInterval(() => { doc.reload(true); history.reload(true); }, 3000);
    return () => clearInterval(t);
  }, [inFlight]); // eslint-disable-line

  useEffect(() => { if (d) pushRecent(user.id, d); }, [d?.id]); // eslint-disable-line

  const regex = useMemo(() => {
    if (term.trim()) return new RegExp(`(${escapeRegExp(term.trim())})`, 'gi');
    if (excerpt) { const r = excerptRegex(excerpt); return r ? new RegExp(r.source, 'i') : null; }
    return null;
  }, [term, excerpt]);

  const segments = useMemo(() => (d?.extracted_text && regex ? d.extracted_text.split(regex) : null), [d?.extracted_text, regex]);
  const matchCount = segments ? Math.floor(segments.length / 2) : 0;

  useEffect(() => setActive(0), [term]);
  useEffect(() => {
    const el = textRef.current?.querySelector(`[data-match="${active}"]`);
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [active, segments]);

  const retry = async () => {
    try {
      await api.post(`/documents/${id}/retry`);
      toast.success('Reprocessing started');
      doc.reload(true); history.reload(true);
    } catch (e) { toast.error(errMsg(e)); }
  };

  if (doc.loading && !d) return <LoadingBlock label="Loading document…" />;
  if (doc.error && !d) return <ErrorState message={doc.error} onRetry={doc.reload} />;

  const step = (dir) => matchCount && setActive((a) => (a + dir + matchCount) % matchCount);

  return (
    <>
      <Link to="/documents" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900"><ArrowLeft className="h-4 w-4" /> Back to documents</Link>
      <Card className="mb-4 p-5">
        <div className="flex flex-wrap items-start gap-4">
          <div className="rounded-xl bg-slate-50 p-3"><FileIcon type={d.file_type} className="h-9 w-9" /></div>
          <div className="min-w-0 flex-1">
            <h1 className="break-words text-xl font-bold text-slate-900">{d.title}</h1>
            <p className="text-sm text-slate-500">{d.original_filename}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <StatusBadge status={d.processing_status} />
              <span>{d.file_type.toUpperCase()} · {formatBytes(d.file_size)}</span>
              <span>Uploaded {fmtDate(d.uploaded_at)}</span>
              {d.archived_at && <Badge className="bg-slate-100 text-slate-600">Archived</Badge>}
              {d.tags?.split(',').filter(Boolean).map((t) => <Badge key={t}>{t.trim()}</Badge>)}
            </div>
          </div>
          <Link to="/chat" state={{ documentId: d.id, title: d.title }} className="btn btn-secondary"><MessageSquare className="h-4 w-4" /> Ask AI</Link>
        </div>
      </Card>

      {d.processing_status === 'FAILED' && (
        <div role="alert" className="mb-4 flex flex-wrap items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 text-rose-500" />
          <div className="min-w-0 flex-1">
            <p className="font-medium text-rose-800">Processing failed</p>
            <p className="break-words text-sm text-rose-700">{d.error_details || 'No error details were recorded.'}</p>
          </div>
          {canManage && !d.archived_at && <Button variant="secondary" onClick={retry}><RotateCcw className="h-4 w-4" /> Retry</Button>}
        </div>
      )}
      {inFlight && <div role="status" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">This document is being processed. The text will appear automatically.</div>}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3">
            <div className="relative min-w-[180px] flex-1">
              <SearchIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input className="input pl-9" placeholder="Find in document…" aria-label="Find in document" value={term} onChange={(e) => setTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && step(e.shiftKey ? -1 : 1)} />
            </div>
            <span className="text-xs text-slate-500" aria-live="polite">{term && (matchCount ? `${active + 1} of ${matchCount}` : 'No matches')}</span>
            <button className="btn btn-ghost px-2" onClick={() => step(-1)} aria-label="Previous match" disabled={!matchCount}><ChevronUp className="h-4 w-4" /></button>
            <button className="btn btn-ghost px-2" onClick={() => step(1)} aria-label="Next match" disabled={!matchCount}><ChevronDown className="h-4 w-4" /></button>
          </div>
          <div ref={textRef} className="max-h-[70vh] overflow-y-auto px-5 py-4 sm:px-8">
            {d.extracted_text ? (
              <article className="whitespace-pre-wrap break-words font-serif text-[15px] leading-7 text-slate-800">
                {segments
                  ? segments.map((s, i) => (i % 2 === 1
                    ? <mark key={i} data-match={(i - 1) / 2} className={`hl ${(i - 1) / 2 === active ? 'hl-active' : ''}`}>{s}</mark>
                    : s))
                  : d.extracted_text}
              </article>
            ) : (
              <p className="py-12 text-center text-sm text-slate-500">
                {d.processing_status === 'COMPLETED' ? 'No text could be extracted from this document.' : 'Extracted text is not available yet.'}
              </p>
            )}
          </div>
        </Card>

        <Card className="h-fit p-4">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-900"><History className="h-4 w-4" /> Processing history</h2>
          {history.loading && !history.data ? <LoadingBlock /> : history.error ? <p className="text-sm text-rose-600">{history.error}</p> :
            !history.data?.length ? <p className="text-sm text-slate-500">No history yet.</p> : (
              <ol className="space-y-3 border-l border-slate-200 pl-4">
                {history.data.map((h) => (
                  <li key={h.id} className="relative">
                    <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-brand-500 ring-4 ring-white" />
                    <StatusBadge status={h.status} />
                    <p className="mt-1 text-xs text-slate-500">{fmtDate(h.created_at)}</p>
                    {h.error_details && <p className="mt-1 break-words text-xs text-rose-600">{h.error_details}</p>}
                  </li>
                ))}
              </ol>
            )}
        </Card>
      </div>
    </>
  );
}
