import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
  const { user, token, logout } = useAuth();
  const [sub, setSub] = useState(null);
  const [enrollCount, setEnrollCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      apiFetch("/subscriptions/me", { token }).catch(() => null),
      apiFetch("/enrollments/me", { token }).catch(() => []),
    ]).then(([subData, enrollments]) => {
      setSub(subData);
      setEnrollCount(enrollments.length);
    }).finally(() => setLoading(false));
  }, []);

  const isPro = sub?.plan === "pro" && sub?.status === "active";
  const maxEnrollments = isPro ? "Unlimited" : `${enrollCount} / 2`;

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Your account information and subscription</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center text-2xl font-bold text-indigo-600">
            {user?.email?.[0]?.toUpperCase() || "👤"}
          </div>
          <div>
            <div className="font-semibold text-gray-800">{user?.email}</div>
            <span className={`text-xs px-2 py-0.5 rounded font-bold ${
              user?.role === "instructor" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
            }`}>{user?.role?.toUpperCase()}</span>
          </div>
        </div>

        <div className="space-y-3 text-sm divide-y divide-gray-100">
          <div className="flex justify-between py-2">
            <span className="text-gray-500">Email</span>
            <span className="font-medium text-gray-800">{user?.email}</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-500">Account Status</span>
            <span className="text-green-600 font-semibold">✅ Active</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-500">Courses Enrolled</span>
            <span className="font-medium text-gray-800">{maxEnrollments}</span>
          </div>
        </div>
      </div>

      {/* Subscription Card */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 text-gray-400 text-sm">Loading billing info...</div>
      ) : sub && (
        <div className={`rounded-2xl p-6 ${isPro ? "bg-indigo-600 text-white" : "bg-white border border-gray-100 shadow-sm"}`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-lg font-bold capitalize">{isPro ? "⭐ Pro Plan" : "🆓 Free Plan"}</div>
              <div className={`text-xs mt-0.5 ${isPro ? "text-indigo-200" : "text-gray-400"}`}>
                Billing Status: <span className={`font-semibold ${
                  sub.status === "active" ? (isPro ? "text-white" : "text-green-600") : "text-red-400"
                }`}>{sub.status.toUpperCase()}</span>
              </div>
            </div>
            <span className={`text-xs px-2 py-1 rounded font-bold ${
              isPro ? "bg-indigo-500 text-white" : "bg-gray-100 text-gray-600"
            }`}>{sub.plan.toUpperCase()}</span>
          </div>

          {sub.current_period_end && (
            <div className={`text-sm mb-4 ${isPro ? "text-indigo-200" : "text-gray-500"}`}>
              {isPro ? "Renews" : "Period ends"}: {new Date(sub.current_period_end).toLocaleDateString()}
            </div>
          )}

          <div className={`space-y-1.5 text-sm mb-5 ${isPro ? "text-indigo-100" : "text-gray-600"}`}>
            <div className="flex items-center gap-2">
              <span>✅</span>
              <span>{isPro ? "Unlimited course enrollments" : "Up to 2 course enrollments"}</span>
            </div>
            {isPro ? (
              <div className="flex items-center gap-2">
                <span>✅</span><span>Priority support</span>
              </div>
            ) : (
              <div className={`flex items-center gap-2 ${isPro ? "" : "text-gray-400"}`}>
                <span>❌</span><span>Pro features locked</span>
              </div>
            )}
          </div>

          <button
            onClick={() => navigate("/app/billing")}
            className={`w-full text-sm font-semibold py-2 rounded-lg transition ${
              isPro
                ? "bg-white text-indigo-600 hover:bg-indigo-50"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            }`}
          >
            {isPro ? "Manage Subscription" : "Upgrade to Pro →"}
          </button>
        </div>
      )}

      {/* Stripe Customer ID */}
      {user?.stripe_customer_id && (
        <div className="bg-gray-50 rounded-xl p-4 text-xs">
          <span className="text-gray-400">Stripe Customer ID: </span>
          <span className="font-mono text-gray-600">{user.stripe_customer_id}</span>
        </div>
      )}

      <button onClick={handleLogout}
        className="w-full text-sm text-red-500 hover:text-red-700 border border-red-200 hover:border-red-300 rounded-lg py-2 transition">
        Logout
      </button>
    </div>
  );
}
