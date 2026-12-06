import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/instructor/users", { token }),
      apiFetch("/courses/", { token }),
      apiFetch("/enrollments/", { token }),
      apiFetch("/subscriptions/", { token }),
    ])
      .then(([users, courses, enrollments, subscriptions]) => {
        const proSubs = subscriptions.filter(s => s.plan === "pro" && s.status === "active");
        const freeSubs = subscriptions.filter(s => s.plan === "free");
        const activeSubs = subscriptions.filter(s => s.status === "active");
        const cancelledSubs = subscriptions.filter(s => s.status === "canceled");
        const totalRevenue = proSubs.length * 999; // example ₹999/month

        const recent = [...enrollments]
          .sort((a, b) => new Date(b.enrolled_at) - new Date(a.enrolled_at))
          .slice(0, 5);

        setStats({
          totalUsers: users.length,
          totalCourses: courses.length,
          totalEnrollments: enrollments.length,
          totalRevenue,
          proUsers: proSubs.length,
          freeUsers: freeSubs.length,
          activeSubs: activeSubs.length,
          cancelledSubs: cancelledSubs.length,
          recentEnrollments: recent,
          users,
          courses,
          subscriptions,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
    </div>
  );

  const cards = [
    { label: "Total Users", value: stats.totalUsers, icon: "👥", color: "bg-blue-50 text-blue-700 border-blue-200" },
    { label: "Total Courses", value: stats.totalCourses, icon: "📚", color: "bg-green-50 text-green-700 border-green-200" },
    { label: "Total Enrollments", value: stats.totalEnrollments, icon: "✅", color: "bg-purple-50 text-purple-700 border-purple-200" },
    { label: "Est. Revenue", value: `₹${stats.totalRevenue.toLocaleString()}`, icon: "💰", color: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  ];

  const subCards = [
    { label: "Free Users", value: stats.freeUsers, icon: "🆓", color: "bg-gray-50 text-gray-700 border-gray-200" },
    { label: "Pro Users", value: stats.proUsers, icon: "⭐", color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
    { label: "Active Subs", value: stats.activeSubs, icon: "🟢", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    { label: "Cancelled Subs", value: stats.cancelledSubs, icon: "🔴", color: "bg-red-50 text-red-700 border-red-200" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Platform overview & analytics</p>
      </div>

      {/* Main Stats */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">📊 Platform Analytics</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map(c => (
            <div key={c.label} className={`rounded-xl border p-5 ${c.color}`}>
              <div className="text-2xl mb-2">{c.icon}</div>
              <div className="text-2xl font-bold">{c.value}</div>
              <div className="text-sm mt-1 opacity-80">{c.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Subscription Stats */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">💳 Subscription Status</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {subCards.map(c => (
            <div key={c.label} className={`rounded-xl border p-5 ${c.color}`}>
              <div className="text-2xl mb-2">{c.icon}</div>
              <div className="text-2xl font-bold">{c.value}</div>
              <div className="text-sm mt-1 opacity-80">{c.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Enrollments */}
      <div>
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">🕐 Recent Enrollments</h2>
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
          {stats.recentEnrollments.length === 0 ? (
            <div className="py-12 text-center text-gray-400">No enrollments yet.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3 text-left">Enrollment ID</th>
                  <th className="px-4 py-3 text-left">User ID</th>
                  <th className="px-4 py-3 text-left">Course ID</th>
                  <th className="px-4 py-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentEnrollments.map(e => (
                  <tr key={e.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-400">#{e.id}</td>
                    <td className="px-4 py-3">User #{e.user_id}</td>
                    <td className="px-4 py-3">Course #{e.course_id}</td>
                    <td className="px-4 py-3 text-gray-400">
                      {new Date(e.enrolled_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
