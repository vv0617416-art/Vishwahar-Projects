import { Link } from 'react-router-dom';
import {
  Area, AreaChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { AlertTriangle, Building2, CheckCircle2, FileText, History, Upload } from 'lucide-react';
import { api } from '../lib/api';
import { fmtDate, getRecent, useFetch } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { Card, EmptyState, ErrorState, FileIcon, PageHeader, Skeleton, StatusBadge } from '../components/ui';

const COLORS = { UPLOADED: '#94a3b8', PROCESSING: '#f59e0b', COMPLETED: '#10b981', FAILED: '#f43f5e' };

function Kpi({ label, value, icon: Icon, tone }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <div className={`rounded-xl p-3 ${tone}`}><Icon className="h-6 w-6" aria-hidden="true" /></div>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(() => api.get('/dashboard/analytics').then((r) => r.data), []);
  const recent = getRecent(user.id);

  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <>
      <PageHeader
        title={`Hello, ${user.full_name.split(' ')[0]} 👋`} subtitle="Here is what is happening across your workspaces."
        actions={<Link to="/documents" className="btn btn-primary"><Upload className="h-4 w-4" /> Upload documents</Link>}
      />
      {loading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi label="Total documents" value={data.total_documents} icon={FileText} tone="bg-indigo-50 text-indigo-600" />
            <Kpi label="Processed" value={data.processed_documents} icon={CheckCircle2} tone="bg-emerald-50 text-emerald-600" />
            <Kpi label="Processing failures" value={data.processing_failures} icon={AlertTriangle} tone="bg-rose-50 text-rose-600" />
            <Kpi label="Active workspaces" value={data.active_workspaces} icon={Building2} tone="bg-amber-50 text-amber-600" />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <Card className="p-5 lg:col-span-2">
              <h2 className="mb-4 font-semibold text-slate-900">Uploads over the last 30 days</h2>
              <div className="h-64" role="img" aria-label="Area chart of document uploads per day">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.uploads_over_time} margin={{ left: -20, right: 8, top: 8 }}>
                    <defs>
                      <linearGradient id="up" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} tick={{ fontSize: 12 }} minTickGap={24} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="count" name="Uploads" stroke="#4f46e5" strokeWidth={2} fill="url(#up)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card className="p-5">
              <h2 className="mb-4 font-semibold text-slate-900">Processing status</h2>
              {data.total_documents === 0 ? (
                <p className="py-16 text-center text-sm text-slate-500">No documents yet</p>
              ) : (
                <div className="h-64" role="img" aria-label="Donut chart of documents by processing status">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={data.processing_status_distribution} dataKey="count" nameKey="status" innerRadius={55} outerRadius={85} paddingAngle={2}>
                        {data.processing_status_distribution.map((s) => <Cell key={s.status} fill={COLORS[s.status]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="mb-3 font-semibold text-slate-900">Recent uploads</h2>
              {data.recent_uploads.length === 0 ? (
                <EmptyState title="Nothing uploaded yet" description="Upload a PDF, DOCX or TXT file to get started." />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {data.recent_uploads.map((d) => (
                    <li key={d.id}>
                      <Link to={`/documents/${d.id}`} className="flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-slate-50">
                        <FileIcon type={d.file_type} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-900">{d.title}</p>
                          <p className="text-xs text-slate-500">{fmtDate(d.uploaded_at)}</p>
                        </div>
                        <StatusBadge status={d.processing_status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card className="p-5">
              <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-900"><History className="h-4 w-4" /> Recently accessed</h2>
              {recent.length === 0 ? (
                <EmptyState title="No recent activity" description="Documents you open will show up here." />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {recent.map((d) => (
                    <li key={d.id}>
                      <Link to={`/documents/${d.id}`} className="flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-slate-50">
                        <FileIcon type={d.file_type} />
                        <p className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900">{d.title}</p>
                        <span className="text-xs text-slate-500">{fmtDate(d.at)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </>
      )}
    </>
  );
}
