import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export function AdminEnrollmentsPage() {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    apiFetch("/enrollments/", { token })
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  const filtered = items.filter(e =>
    String(e.user_id).includes(search) || String(e.course_id).includes(search)
  );

  // Stats
  const today = new Date();
  const thisMonth = items.filter(e => {
    const d = new Date(e.enrolled_at);
    return d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
  });
  const thisWeek = items.filter(e => {
    const d = new Date(e.enrolled_at);
    return (today - d) / (1000 * 60 * 60 * 24) <= 7;
  });

  const recentActivity = [...items]
    .sort((a, b) => new Date(b.enrolled_at) - new Date(a.enrolled_at))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">All Enrollments</h1>
        <p className="text-gray-500 text-sm mt-1">Track student enrollment activity</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="text-2xl font-bold text-indigo-700">{items.length}</div>
          <div className="text-sm text-gray-500 mt-0.5">Total Enrollments</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="text-2xl font-bold text-green-600">{thisMonth.length}</div>
          <div className="text-sm text-gray-500 mt-0.5">This Month</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="text-2xl font-bold text-blue-600">{thisWeek.length}</div>
          <div className="text-sm text-gray-500 mt-0.5">This Week</div>
        </div>
      </div>

      {/* Recent Activity */}
      {recentActivity.length > 0 && (
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4">
          <h2 className="text-sm font-semibold text-indigo-700 mb-3">🕐 Recent Student Activity</h2>
          <div className="space-y-2">
            {recentActivity.map(e => (
              <div key={e.id} className="flex items-center gap-3 text-sm">
                <span className="w-7 h-7 bg-indigo-100 rounded-full flex items-center justify-center text-xs font-bold text-indigo-600">
                  {e.user_id}
                </span>
                <span className="text-gray-700">User <b>#{e.user_id}</b> enrolled in Course <b>#{e.course_id}</b></span>
                <span className="ml-auto text-xs text-gray-400">{new Date(e.enrolled_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Table */}
      <div>
        <input
          type="text" placeholder="🔍 Search by user ID or course ID..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-full max-w-xs mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">User ID</th>
                <th className="px-4 py-3 text-left">Course ID</th>
                <th className="px-4 py-3 text-left">Enrolled At</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(e => (
                <tr key={e.id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-400">#{e.id}</td>
                  <td className="px-4 py-3 font-medium">User #{e.user_id}</td>
                  <td className="px-4 py-3">Course #{e.course_id}</td>
                  <td className="px-4 py-3 text-gray-400">{new Date(e.enrolled_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <div className="text-center py-12 text-gray-400">Loading...</div>}
          {!loading && filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400">No enrollments found.</div>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminSubscriptionsPage() {
  const { token } = useAuth();
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/subscriptions/", { token })
      .then(setSubs)
      .finally(() => setLoading(false));
  }, []);

  const freeUsers = subs.filter(s => s.plan === "free").length;
  const proUsers = subs.filter(s => s.plan === "pro").length;
  const activeSubs = subs.filter(s => s.status === "active").length;
  const cancelledSubs = subs.filter(s => s.status === "canceled").length;

  const planColor = (plan) => plan === "pro"
    ? "bg-indigo-100 text-indigo-700"
    : "bg-gray-100 text-gray-600";
  const statusColor = (s) =>
    s === "active" ? "text-green-600 bg-green-50" :
    s === "canceled" ? "text-red-500 bg-red-50" : "text-yellow-600 bg-yellow-50";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Subscription Status</h1>
        <p className="text-gray-500 text-sm mt-1">Manage and monitor user subscriptions</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
          <div className="text-3xl mb-1">🆓</div>
          <div className="text-2xl font-bold text-gray-700">{freeUsers}</div>
          <div className="text-sm text-gray-500">Free Users</div>
        </div>
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
          <div className="text-3xl mb-1">⭐</div>
          <div className="text-2xl font-bold text-indigo-700">{proUsers}</div>
          <div className="text-sm text-indigo-600">Pro Users</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="text-3xl mb-1">🟢</div>
          <div className="text-2xl font-bold text-green-700">{activeSubs}</div>
          <div className="text-sm text-green-600">Active Subscriptions</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="text-3xl mb-1">🔴</div>
          <div className="text-2xl font-bold text-red-700">{cancelledSubs}</div>
          <div className="text-sm text-red-500">Cancelled Subscriptions</div>
        </div>
      </div>

      {/* Progress Bar */}
      {subs.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-medium text-gray-700">Pro conversion rate</span>
            <span className="font-bold text-indigo-700">{Math.round((proUsers / subs.length) * 100)}%</span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all"
              style={{ width: `${Math.round((proUsers / subs.length) * 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>Free: {freeUsers}</span>
            <span>Pro: {proUsers}</span>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="px-4 py-3 text-left">ID</th>
              <th className="px-4 py-3 text-left">User ID</th>
              <th className="px-4 py-3 text-left">Plan</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Stripe Sub ID</th>
              <th className="px-4 py-3 text-left">Period End</th>
            </tr>
          </thead>
          <tbody>
            {subs.map(s => (
              <tr key={s.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-400">#{s.id}</td>
                <td className="px-4 py-3">User #{s.user_id}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded font-bold ${planColor(s.plan)}`}>
                    {s.plan.toUpperCase()}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded font-semibold ${statusColor(s.status)}`}>
                    {s.status.toUpperCase()}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-gray-400">
                  {s.stripe_subscription_id || "—"}
                </td>
                <td className="px-4 py-3 text-gray-400">
                  {s.current_period_end ? new Date(s.current_period_end).toLocaleDateString() : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <div className="text-center py-12 text-gray-400">Loading...</div>}
        {!loading && subs.length === 0 && (
          <div className="text-center py-12 text-gray-400">No subscriptions yet.</div>
        )}
      </div>
    </div>
  );
}
