import { useEffect, useRef } from 'react';
import {
  AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Clock, File, FileText, FileType2, Inbox, Loader2, X,
} from 'lucide-react';
import { cn } from '../lib/utils';

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={cn('animate-spin text-brand-600', className)} aria-hidden="true" />;
}

export function Button({ variant = 'primary', loading, children, className, ...rest }) {
  return (
    <button className={cn('btn', `btn-${variant}`, className)} disabled={loading || rest.disabled} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Field({ label, error, hint, children, htmlFor }) {
  return (
    <div>
      {label && <label htmlFor={htmlFor} className="label">{label}</label>}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p role="alert" className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export function Card({ className, children, ...rest }) {
  return <div className={cn('card', className)} {...rest}>{children}</div>;
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

const STATUS = {
  UPLOADED: { cls: 'bg-slate-100 text-slate-700 ring-slate-200', Icon: Clock },
  PROCESSING: { cls: 'bg-amber-50 text-amber-700 ring-amber-200', Icon: Loader2 },
  COMPLETED: { cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200', Icon: CheckCircle2 },
  FAILED: { cls: 'bg-rose-50 text-rose-700 ring-rose-200', Icon: AlertTriangle },
};
export function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.UPLOADED;
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset', s.cls)}>
      <s.Icon className={cn('h-3 w-3', status === 'PROCESSING' && 'animate-spin')} aria-hidden="true" />
      {status}
    </span>
  );
}

export function Badge({ children, className }) {
  return (
    <span className={cn('inline-flex items-center rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700', className)}>
      {children}
    </span>
  );
}

export function FileIcon({ type, className = 'h-6 w-6' }) {
  const t = (type || '').toLowerCase();
  if (t === 'pdf') return <FileText className={cn('text-rose-500', className)} aria-label="PDF file" />;
  if (t === 'docx') return <FileType2 className={cn('text-blue-500', className)} aria-label="Word file" />;
  if (t === 'txt') return <File className={cn('text-slate-500', className)} aria-label="Text file" />;
  return <File className={cn('text-slate-400', className)} />;
}

export function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="mb-3 rounded-full bg-slate-100 p-3"><Icon className="h-6 w-6 text-slate-500" aria-hidden="true" /></div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-xl border border-rose-200 bg-rose-50 px-6 py-10 text-center">
      <AlertTriangle className="mb-2 h-6 w-6 text-rose-500" aria-hidden="true" />
      <p className="text-sm font-medium text-rose-800">{message}</p>
      {onRetry && <Button variant="secondary" className="mt-4" onClick={() => onRetry()}>Try again</Button>}
    </div>
  );
}

export function LoadingBlock({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500" role="status">
      <Spinner /> {label}
    </div>
  );
}

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-lg bg-slate-200/70', className)} />;
}

export function Modal({ open, onClose, title, children, footer, size = 'md' }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    ref.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  const width = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }[size];
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
        className={cn('relative flex max-h-[90vh] w-full flex-col rounded-t-2xl bg-white shadow-xl sm:rounded-2xl', width)}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <button className="rounded-lg p-1 text-slate-500 hover:bg-slate-100" onClick={onClose} aria-label="Close dialog">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', danger, loading, onConfirm, onClose }) {
  return (
    <Modal
      open={open} onClose={onClose} title={title} size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </>
      }
    >
      <p className="text-sm text-slate-600">{message}</p>
    </Modal>
  );
}

export function Pagination({ page, limit, total, hasNext, onPage }) {
  const pages = total != null ? Math.max(1, Math.ceil(total / limit)) : null;
  const next = pages != null ? page < pages : !!hasNext;
  return (
    <nav className="mt-5 flex items-center justify-between gap-3 text-sm" aria-label="Pagination">
      <p className="text-slate-500">
        {total != null ? `${total} item${total === 1 ? '' : 's'} · Page ${page} of ${pages}` : `Page ${page}`}
      </p>
      <div className="flex gap-2">
        <Button variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" /> Prev
        </Button>
        <Button variant="secondary" disabled={!next} onClick={() => onPage(page + 1)} aria-label="Next page">
          Next <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
}

/** Wraps matches of `regex` in <mark>. */
export function Highlight({ text, regex }) {
  if (!text || !regex) return text;
  const parts = text.split(regex);
  return parts.map((p, i) => (i % 2 === 1 ? <mark key={i} className="hl">{p}</mark> : p));
}
