import { useState } from 'react';
import { toast } from 'sonner';
import { api, errMsg } from '../lib/api';
import { useFetch } from '../lib/useFetch';
import { fmtDateTime, paginate, titleCase } from '../lib/utils';
import { Async, Badge, PageHeader, Pagination } from '../components/ui';

const SIZE = 10;

export default function Notifications() {
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const list = useFetch(() => api.notifications({ unread_only: filter === 'unread', limit: 100 }), [filter], { live: true });

  const markOne = async (n) => {
    if (n.is_read) return;
    try { await api.markRead(n.id); list.refresh(); } catch (e) { toast.error(errMsg(e)); }
  };
  const markAll = async () => {
    try {
      const unread = (list.data || []).filter((n) => !n.is_read);
      await Promise.all(unread.map((n) => api.markRead(n.id)));
      toast.success(`Marked ${unread.length} as read`);
      list.refresh();
    } catch (e) { toast.error(errMsg(e)); }
  };
  const unreadCount = (list.data || []).filter((n) => !n.is_read).length;
  const pg = paginate(list.data || [], page, SIZE);

  return (
    <>
      <PageHeader title="Notifications" actions={
        <>
          <select aria-label="Filter" className="input w-auto" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }}>
            <option value="all">All</option>
            <option value="unread">Unread</option>
          </select>
          <button className="btn-light" disabled={unreadCount === 0} onClick={markAll}>Mark all as read</button>
        </>
      } />
      <div className="card overflow-hidden">
        <Async state={list} isEmpty={(d) => d.length === 0} empty={filter === 'unread' ? 'No unread notifications.' : 'No notifications yet.'}>
          {() => (
            <>
              <ul className="divide-y divide-gray-100">
                {pg.rows.map((n) => (
                  <li key={n.id} className={`flex items-start justify-between gap-3 px-4 py-3 text-sm ${n.is_read ? '' : 'bg-blue-50'}`}>
                    <div>
                      <p className={n.is_read ? '' : 'font-semibold'}>{n.title} <Badge>{titleCase(n.notification_type)}</Badge></p>
                      <p className="text-gray-600">{n.message}</p>
                      <p className="text-xs text-gray-500">{fmtDateTime(n.created_at)}</p>
                    </div>
                    {!n.is_read && <button className="btn-light shrink-0" onClick={() => markOne(n)}>Mark read</button>}
                  </li>
                ))}
              </ul>
              <Pagination page={pg.page} pages={pg.pages} total={pg.total} onPage={setPage} />
            </>
          )}
        </Async>
      </div>
    </>
  );
}
