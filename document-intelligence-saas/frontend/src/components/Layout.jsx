import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell, Boxes, FolderOpen, FileText, LayoutDashboard, LogOut, Menu, MessageSquare, Search, Users, UserCog, X, Building2,
} from 'lucide-react';
import { api } from '../lib/api';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/documents', label: 'Documents', icon: FileText },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/chat', label: 'AI Chat', icon: MessageSquare },
  { to: '/collections', label: 'Collections', icon: FolderOpen },
  { to: '/members', label: 'Members', icon: Users },
  { to: '/workspaces', label: 'Workspaces', icon: Building2 },
  { to: '/notifications', label: 'Notifications', icon: Bell },
];

function NavItems({ onClick, admin }) {
  const items = admin ? [...NAV, { to: '/admin/users', label: 'Users (Admin)', icon: UserCog }] : NAV;
  return (
    <nav aria-label="Main" className="space-y-1">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to} to={to} end={end} onClick={onClick}
          className={({ isActive }) =>
            cn('flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition',
              isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100')}
        >
          <Icon className="h-5 w-5" aria-hidden="true" /> {label}
        </NavLink>
      ))}
    </nav>
  );
}

const Brand = () => (
  <Link to="/" className="flex items-center gap-2 px-3 py-4 text-lg font-bold text-slate-900">
    <span className="rounded-lg bg-brand-600 p-1.5 text-white"><Boxes className="h-5 w-5" aria-hidden="true" /></span>
    DocuMind
  </Link>
);

export default function Layout() {
  const { user, logout } = useAuth();
  const { workspaces, currentId, select } = useWorkspace();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    let alive = true;
    const load = () =>
      api.get('/notifications', { params: { unread_only: true, limit: 100 } })
        .then((r) => alive && setUnread(r.data.length))
        .catch(() => {});
    load();
    const t = setInterval(load, 30000);
    const onChange = () => load();
    window.addEventListener('notifications:changed', onChange);
    return () => { alive = false; clearInterval(t); window.removeEventListener('notifications:changed', onChange); };
  }, []);

  const doLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="min-h-screen lg:flex">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[60] focus:rounded focus:bg-white focus:p-2">
        Skip to content
      </a>

      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white lg:block">
        <div className="sticky top-0 flex h-screen flex-col px-3">
          <Brand />
          <div className="flex-1 overflow-y-auto pb-4"><NavItems admin={user?.role === 'admin'} /></div>
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="relative h-full w-64 bg-white px-3 shadow-xl">
            <div className="flex items-center justify-between">
              <Brand />
              <button onClick={() => setOpen(false)} className="rounded p-1.5 hover:bg-slate-100" aria-label="Close menu"><X className="h-5 w-5" /></button>
            </div>
            <NavItems admin={user?.role === 'admin'} onClick={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
          <button className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <label htmlFor="ws-select" className="sr-only">Current workspace</label>
            <select
              id="ws-select" className="input max-w-[220px] py-1.5 font-medium" value={currentId ?? ''}
              onChange={(e) => select(Number(e.target.value))} disabled={!workspaces.length}
            >
              {!workspaces.length && <option value="">No workspace</option>}
              {workspaces.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          <Link to="/notifications" className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label={`Notifications, ${unread} unread`}>
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {unread > 99 ? '99+' : unread}
              </span>
            )}
          </Link>
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium leading-tight text-slate-900">{user?.full_name}</p>
            <p className="text-xs capitalize text-slate-500">{user?.role}</p>
          </div>
          <button className="btn btn-ghost px-2.5" onClick={doLogout} aria-label="Log out">
            <LogOut className="h-4 w-4" /> <span className="hidden md:inline">Logout</span>
          </button>
        </header>
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6"><Outlet /></main>
      </div>
    </div>
  );
}
