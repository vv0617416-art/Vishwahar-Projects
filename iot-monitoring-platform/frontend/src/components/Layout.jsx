import { useEffect, useRef } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { useLive } from '../context/LiveContext';
import { useFetch } from '../lib/useFetch';
import { api } from '../lib/api';
import { cx, titleCase } from '../lib/utils';

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/devices', label: 'Devices' },
  { to: '/alerts', label: 'Alerts' },
  { to: '/maintenance', label: 'Maintenance' },
  { to: '/rules', label: 'Alert Rules', roles: ['Admin', 'Operator'] },
  { to: '/users', label: 'Users', roles: ['Admin'] },
  { to: '/sites', label: 'Sites', roles: ['Admin'] },
  { to: '/organizations', label: 'Organizations', roles: ['Admin'] },
];

/** Shows a toast the first time a new HIGH / CRITICAL alert appears. */
function AlertWatcher() {
  const { tick } = useLive();
  const nav = useNavigate();
  const seen = useRef(null);
  useEffect(() => {
    let off = false;
    api
      .openAlerts()
      .then((list) => {
        if (off) return;
        if (seen.current === null) {
          seen.current = new Set(list.map((a) => a.id));
          return;
        }
        list.forEach((a) => {
          if (seen.current.has(a.id)) return;
          seen.current.add(a.id);
          if (a.severity !== 'CRITICAL' && a.severity !== 'HIGH') return;
          const show = a.severity === 'CRITICAL' ? toast.error : toast.warning;
          show(`${titleCase(a.severity)} alert: ${a.title}`, { description: a.message, action: { label: 'View', onClick: () => nav(`/alerts/${a.id}`) } });
        });
      })
      .catch(() => {});
    return () => {
      off = true;
    };
  }, [tick]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function Layout() {
  const { user, logout } = useAuth();
  const { status } = useLive();
  const unread = useFetch(() => api.notifications({ unread_only: true, limit: 100 }), [], { live: true });
  const count = unread.data?.length || 0;

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <span className="text-lg font-bold">IoT Monitoring</span>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className={status === 'live' ? 'text-green-600' : 'text-yellow-600'}>
              {status === 'live' ? '● Live' : '● Reconnecting'}
            </span>
            <NavLink to="/notifications" className="underline">Notifications{count > 0 && ` (${count})`}</NavLink>
            <span>{user.name} ({user.role})</span>
            <button className="btn-light" onClick={logout}>Logout</button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl flex-wrap gap-1 px-4 pb-2" aria-label="Main">
          {NAV.filter((n) => !n.roles || n.roles.includes(user.role)).map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) => cx('rounded px-3 py-1.5 text-sm', isActive ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100')}
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl p-4">
        <Outlet />
      </main>
      <AlertWatcher />
    </div>
  );
}
