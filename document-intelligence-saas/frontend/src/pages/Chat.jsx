import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertCircle, Bot, Check, Copy, ExternalLink, FileText, MessageSquarePlus, Send, Settings2, Sparkles, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { cn, store, useFetch } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';
import RequireWorkspace from '../components/RequireWorkspace';
import { Button, Card, LoadingBlock, Modal } from '../components/ui';

const SUGGESTIONS = ['Summarise the key points of these documents', 'What are the main rules or deadlines mentioned?', 'Who is responsible for what?'];

function Message({ m, onCite }) {
  const [copied, setCopied] = useState(false);
  const mine = m.role === 'user';
  const copy = async () => {
    try { await navigator.clipboard.writeText(m.content); setCopied(true); setTimeout(() => setCopied(false), 1500); }
    catch { toast.error('Could not copy to clipboard'); }
  };
  return (
    <div className={cn('flex gap-3', mine && 'flex-row-reverse')}>
      <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', mine ? 'bg-slate-800 text-white' : 'bg-brand-100 text-brand-700')} aria-hidden="true">
        {mine ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      <div className={cn('max-w-[85%] space-y-2', mine && 'text-right')}>
        <div className={cn('inline-block whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-left text-sm leading-6',
          mine ? 'bg-brand-600 text-white' : m.error ? 'border border-rose-200 bg-rose-50 text-rose-800' : 'border border-slate-200 bg-white text-slate-800 shadow-sm')}>
          {m.error && <AlertCircle className="mr-1 inline h-4 w-4 align-text-bottom" aria-hidden="true" />}
          {m.content}
        </div>
        {!mine && !m.error && m.citations?.length > 0 && (
          <div>
            <p className="mb-1 text-xs font-medium text-slate-500">Sources</p>
            <div className="flex flex-wrap gap-1.5">
              {m.citations.map((c, i) => (
                <button key={`${c.chunk_id}-${i}`} onClick={() => onCite(c)}
                  className="inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 hover:border-brand-500 hover:text-brand-700">
                  <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">[{i + 1}] {c.document_title}{c.page_number ? ` · p.${c.page_number}` : ''}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {!mine && !m.error && (
          <button onClick={copy} className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800" aria-label="Copy answer">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />} {copied ? 'Copied' : 'Copy'}
          </button>
        )}
      </div>
    </div>
  );
}

function ChatInner() {
  const { user } = useAuth();
  const { currentId, current } = useWorkspace();
  const location = useLocation();
  const sKey = `docmind_sessions_${user.id}`;
  const cKey = (id) => `docmind_cites_${user.id}_${id}`;

  const [sessions, setSessions] = useState(() => store.get(sKey, []));
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [mode, setMode] = useState(location.state?.documentId ? 'documents' : 'all');
  const [selDocs, setSelDocs] = useState(location.state?.documentId ? [location.state.documentId] : []);
  const [collectionId, setCollectionId] = useState('');
  const [scopeOpen, setScopeOpen] = useState(false);
  const [cite, setCite] = useState(null);
  const endRef = useRef(null);

  const docs = useFetch(() => api.get('/documents', { params: { workspace_id: currentId, limit: 100, processing_status: 'COMPLETED' } }).then((r) => r.data.items), [currentId]);
  const cols = useFetch(() => api.get(`/workspaces/${currentId}/collections`).then((r) => r.data), [currentId]);

  const mySessions = sessions.filter((s) => s.workspace_id === currentId);
  useEffect(() => { setSessionId(null); setMessages([]); }, [currentId]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, sending]);

  const saveSessions = (list) => { setSessions(list); store.set(sKey, list); };

  const openSession = async (id) => {
    setSessionId(id); setLoadingMsgs(true);
    try {
      const { data } = await api.get(`/chat/sessions/${id}/messages`);
      const cached = store.get(cKey(id), []);
      let a = 0;
      setMessages(data.map((m) => (m.role === 'assistant' ? { ...m, citations: cached[a++] || [] } : m)));
    } catch (e) { toast.error(errMsg(e, 'Could not load conversation')); setMessages([]); }
    finally { setLoadingMsgs(false); }
  };

  const newChat = () => { setSessionId(null); setMessages([]); setInput(''); };

  const send = async (text) => {
    const question = (text ?? input).trim();
    if (!question || sending) return;
    if (mode === 'documents' && !selDocs.length) { toast.error('Select at least one document, or switch to "All documents".'); setScopeOpen(true); return; }
    if (mode === 'collection' && !collectionId) { toast.error('Select a collection first.'); setScopeOpen(true); return; }
    setInput(''); setSending(true);
    setMessages((m) => [...m, { id: `tmp-${Date.now()}`, role: 'user', content: question }]);
    let sid = sessionId;
    try {
      if (!sid) {
        const { data } = await api.post('/chat/sessions', { workspace_id: currentId, title: question.slice(0, 60) });
        sid = data.id;
        setSessionId(sid);
        saveSessions([{ id: sid, workspace_id: currentId, title: data.title, created_at: data.created_at }, ...sessions]);
      }
      const body = { question };
      if (mode === 'documents') body.document_ids = selDocs;
      if (mode === 'collection') body.collection_id = Number(collectionId);
      const { data } = await api.post(`/chat/sessions/${sid}/messages`, body, { timeout: 120000 });
      store.set(cKey(sid), [...store.get(cKey(sid), []), data.citations]);
      setMessages((m) => [...m, { id: `a-${Date.now()}`, role: 'assistant', content: data.answer, citations: data.citations }]);
    } catch (e) {
      const msg = errMsg(e, 'The AI could not answer. Please try again.');
      const hint = e.response?.status === 429 ? ' You have hit the AI rate limit — wait a moment and retry.'
        : e.response?.status === 504 || e.code === 'ECONNABORTED' ? ' The request took too long.' : '';
      setMessages((m) => [...m, { id: `err-${Date.now()}`, role: 'assistant', error: true, content: msg + hint, retry: question }]);
      toast.error(msg);
    } finally { setSending(false); }
  };

  const lastErr = messages[messages.length - 1]?.error ? messages[messages.length - 1] : null;
  const scopeLabel = mode === 'all' ? 'All accessible documents' : mode === 'collection'
    ? `Collection: ${cols.data?.find((c) => String(c.id) === String(collectionId))?.name || '—'}` : `${selDocs.length} document${selDocs.length === 1 ? '' : 's'} selected`;

  return (
    <div className="grid h-[calc(100vh-130px)] min-h-[520px] gap-4 lg:grid-cols-[260px_1fr]">
      <Card className="hidden flex-col overflow-hidden lg:flex">
        <div className="p-3"><Button className="w-full" onClick={newChat}><MessageSquarePlus className="h-4 w-4" /> New chat</Button></div>
        <p className="px-4 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">History</p>
        <ul className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-2">
          {mySessions.length === 0 && <li className="px-2 py-3 text-sm text-slate-500">No conversations yet.</li>}
          {mySessions.map((s) => (
            <li key={s.id}>
              <button onClick={() => openSession(s.id)} className={cn('w-full truncate rounded-lg px-3 py-2 text-left text-sm', s.id === sessionId ? 'bg-brand-50 font-medium text-brand-700' : 'text-slate-700 hover:bg-slate-100')}>{s.title}</button>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="flex min-h-0 flex-col overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-slate-900">AI assistant · {current?.name}</p>
            <p className="truncate text-xs text-slate-500">Answering from: {scopeLabel}</p>
          </div>
          {mySessions.length > 0 && (
            <select className="input max-w-[180px] py-1.5 lg:hidden" aria-label="Conversation history" value={sessionId ?? ''} onChange={(e) => (e.target.value ? openSession(Number(e.target.value)) : newChat())}>
              <option value="">New chat</option>{mySessions.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
          )}
          <Button variant="secondary" onClick={() => setScopeOpen(true)}><Settings2 className="h-4 w-4" /> Sources</Button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto bg-slate-50/60 px-4 py-5" aria-live="polite">
          {loadingMsgs ? <LoadingBlock /> : messages.length === 0 ? (
            <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center text-center">
              <div className="mb-3 rounded-2xl bg-brand-100 p-3 text-brand-600"><Sparkles className="h-6 w-6" aria-hidden="true" /></div>
              <h2 className="text-lg font-semibold text-slate-900">Ask your documents anything</h2>
              <p className="mt-1 text-sm text-slate-500">Answers are grounded in the documents you choose, with clickable sources.</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 hover:border-brand-500">{s}</button>)}
              </div>
            </div>
          ) : messages.map((m) => <Message key={m.id} m={m} onCite={setCite} />)}
          {sending && (
            <div className="flex items-center gap-3" role="status" aria-label="AI is generating an answer">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-700"><Bot className="h-4 w-4" /></div>
              <div className="flex gap-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                {[0, 150, 300].map((d) => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} />)}
              </div>
            </div>
          )}
          {lastErr && !sending && <div className="text-center"><Button variant="secondary" onClick={() => { setMessages((m) => m.slice(0, -2)); send(lastErr.retry); }}>Retry last question</Button></div>}
          <div ref={endRef} />
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-end gap-2 border-t border-slate-200 p-3">
          <label htmlFor="q" className="sr-only">Your question</label>
          <textarea id="q" rows={1} maxLength={5000} className="input max-h-32 min-h-[42px] resize-none" placeholder="Ask a question about your documents…" value={input}
            onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} />
          <Button type="submit" disabled={!input.trim()} loading={sending} aria-label="Send question"><Send className="h-4 w-4" /></Button>
        </form>
      </Card>

      <Modal open={scopeOpen} onClose={() => setScopeOpen(false)} title="Choose answer sources" size="lg" footer={<Button onClick={() => setScopeOpen(false)}>Done</Button>}>
        <fieldset className="mb-4 space-y-2">
          <legend className="sr-only">Scope</legend>
          {[['all', 'All accessible documents in this workspace'], ['collection', 'A collection'], ['documents', 'Specific documents']].map(([v, label]) => (
            <label key={v} className="flex items-center gap-2 text-sm"><input type="radio" name="scope" checked={mode === v} onChange={() => setMode(v)} /> {label}</label>
          ))}
        </fieldset>
        {mode === 'collection' && (
          <select className="input" aria-label="Collection" value={collectionId} onChange={(e) => setCollectionId(e.target.value)}>
            <option value="">Select a collection…</option>{cols.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}
        {mode === 'documents' && (docs.loading ? <LoadingBlock /> : !docs.data?.length ? <p className="text-sm text-slate-500">No processed documents yet.</p> : (
          <ul className="max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
            {docs.data.map((d) => (
              <li key={d.id}><label className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-slate-50">
                <input type="checkbox" checked={selDocs.includes(d.id)} onChange={() => setSelDocs((s) => (s.includes(d.id) ? s.filter((x) => x !== d.id) : [...s, d.id]))} />
                <span className="truncate">{d.title}</span></label></li>
            ))}
          </ul>
        ))}
        <p className="mt-3 text-xs text-slate-500">The AI only sees documents you are authorised to access in this workspace.</p>
      </Modal>

      <Modal open={!!cite} onClose={() => setCite(null)} title="Source reference"
        footer={cite && <Link className="btn btn-primary" to={`/documents/${cite.document_id}?excerpt=${encodeURIComponent(cite.source_excerpt)}`}><ExternalLink className="h-4 w-4" /> Open in document</Link>}>
        {cite && (
          <div className="space-y-3">
            <div><p className="text-sm font-semibold text-slate-900">{cite.document_title}</p>
              <p className="text-xs text-slate-500">{cite.page_number ? `Page ${cite.page_number}` : 'Page not available'} · Section #{cite.chunk_id}</p></div>
            <blockquote className="whitespace-pre-wrap break-words rounded-lg border-l-4 border-brand-500 bg-slate-50 p-3 text-sm leading-6 text-slate-700">{cite.source_excerpt}</blockquote>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function Chat() {
  return <RequireWorkspace><ChatInner /></RequireWorkspace>;
}
