import { useEffect } from 'react';
import { cx, titleCase } from '../lib/utils';

const TONES = {
  green: 'bg-green-100 text-green-800',
  red: 'bg-red-100 text-red-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  orange: 'bg-orange-100 text-orange-800',
  blue: 'bg-blue-100 text-blue-800',
  gray: 'bg-gray-100 text-gray-700',
};

export function Badge({ tone = 'gray', children }) {
  return <span className={cx('inline-block whitespace-nowrap rounded px-2 py-0.5 text-xs font-medium', TONES[tone])}>{children}</span>;
}

const MAPS = {
  device: { ONLINE: 'green', OFFLINE: 'gray', WARNING: 'yellow', ERROR: 'red' },
  severity: { LOW: 'blue', MEDIUM: 'yellow', HIGH: 'orange', CRITICAL: 'red' },
  alert: { OPEN: 'red', ACKNOWLEDGED: 'yellow', RESOLVED: 'green' },
  task: { PENDING: 'gray', IN_PROGRESS: 'blue', COMPLETED: 'green', CANCELLED: 'gray' },
  priority: { LOW: 'gray', MEDIUM: 'blue', HIGH: 'orange', URGENT: 'red' },
  risk: { LOW: 'green', MEDIUM: 'yellow', HIGH: 'red' },
};

export function StatusBadge({ kind, value }) {
  return <Badge tone={MAPS[kind][value] || 'gray'}>{titleCase(value)}</Badge>;
}

export function PageHeader({ title, actions }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h1 className="text-xl font-semibold">{title}</h1>
      <div className="flex flex-wrap items-center gap-2">{actions}</div>
    </div>
  );
}

export function Card({ title, actions, children, className }) {
  return (
    <section className={cx('card', className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-4 py-2">
          <h2 className="font-semibold">{title}</h2>
          {actions}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export const Loading = () => <p className="p-4 text-sm text-gray-500">Loading...</p>;
export const Empty = ({ text }) => <p className="p-4 text-center text-sm text-gray-500">{text}</p>;

export function ErrorBox({ message, onRetry }) {
  return (
    <div className="p-4 text-center text-sm" role="alert">
      <p className="text-red-600">{message}</p>
      {onRetry && <button className="btn-light mt-2" onClick={onRetry}>Retry</button>}
    </div>
  );
}

/** Shows loading / error / empty / content for a useFetch result. */
export function Async({ state, isEmpty, empty = 'Nothing to show.', children }) {
  if (state.loading && !state.data) return <Loading />;
  if (state.error) return <ErrorBox message={state.error} onRetry={state.reload} />;
  if (isEmpty && isEmpty(state.data)) return <Empty text={empty} />;
  return children(state.data);
}

export function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600" role="alert">{error}</p>}
    </div>
  );
}

export function Pagination({ page, pages, total, onPage }) {
  if (total === 0) return null;
  return (
    <div className="flex items-center justify-between border-t border-gray-200 px-4 py-2 text-sm">
      <span className="text-gray-500">{total} total</span>
      <div className="flex items-center gap-2">
        <button className="btn-light" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
        <span>Page {page} of {pages}</span>
        <button className="btn-light" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded bg-white p-5 shadow">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="text-xl leading-none text-gray-500" aria-label="Close">&times;</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function FormButtons({ onCancel, submitting, label }) {
  return (
    <div className="mt-4 flex justify-end gap-2">
      <button type="button" className="btn-light" onClick={onCancel}>Cancel</button>
      <button className="btn-primary" disabled={submitting}>{submitting ? 'Saving...' : label}</button>
    </div>
  );
}

export const confirmBox = (message) => window.confirm(message);
