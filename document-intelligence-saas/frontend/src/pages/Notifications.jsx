import { useState } from 'react';
import { Bell, CheckCheck, Circle } from 'lucide-react';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { cn, timeAgo, useFetch } from '../lib/utils';
import { Badge, Button, Card, EmptyState, ErrorState, LoadingBlock, PageHeader, Pagination } from '../components/ui';

export default function Notifications() {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 15;
  const { data, loading, error, reload } = useFetch(
    () => api.get('/notifications', { params: { page, limit, unread_only: unreadOnly } }).then((r) => r.data),
    [page, unreadOnly]
  );
  const changed = () => window.dispatchEvent(new Event('notifications:changed'));

  const markRead = async (n) => {
    if (n.is_read) return;
    try { await api.patch(`/notifications/${n.id}/read`); reload(true); changed(); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const markAll = async () => {
    const unread = (data || []).filter((n) => !n.is_read);
    try { await Promise.all(unread.map((n) => api.patch(`/notifications/${n.id}/read`))); toast.success('Marked as read'); reload(true); changed(); }
    catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <>
      <PageHeader title="Notifications" subtitle="Processing results, invitations and access changes."
        actions={<>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" className="h-4 w-4 rounded border-slate-300" checked={unreadOnly} onChange={(e) => { setUnreadOnly(e.target.checked); setPage(1); }} /> Unread only
          </label>
          <Button variant="secondary" onClick={markAll} disabled={!data?.some((n) => !n.is_read)}><CheckCheck className="h-4 w-4" /> Mark page as read</Button>
        </>} />
      {loading && !data ? <LoadingBlock /> : error ? <ErrorState message={error} onRetry={reload} /> :
        !data.length ? (
          <EmptyState icon={Bell} title={unreadOnly ? 'No unread notifications' : "You're all caught up"} description="New notifications will appear here." />
        ) : (
          <>
            <Card>
              <ul className="divide-y divide-slate-100">
                {data.map((n) => (
                  <li key={n.id}>
                    <button onClick={() => markRead(n)} className={cn('flex w-full items-start gap-3 px-4 py-4 text-left hover:bg-slate-50', !n.is_read && 'bg-brand-50/40')} aria-label={`${n.is_read ? 'Read' : 'Unread'} notification: ${n.title}`}>
                      <Circle className={cn('mt-1.5 h-2.5 w-2.5 shrink-0', n.is_read ? 'fill-transparent text-slate-300' : 'fill-brand-600 text-brand-600')} aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className={cn('text-sm text-slate-900', !n.is_read && 'font-semibold')}>{n.title}</p>
                          <Badge className="bg-slate-100 text-slate-600">{n.notification_type}</Badge>
                        </div>
                        <p className="mt-0.5 break-words text-sm text-slate-600">{n.message}</p>
                      </div>
                      <span className="shrink-0 text-xs text-slate-400">{timeAgo(n.created_at)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
            <Pagination page={page} limit={limit} hasNext={data.length === limit} onPage={setPage} />
          </>
        )}
    </>
  );
}
