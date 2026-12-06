import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export default function BillingPage() {
  const { token } = useAuth();
  const [sub, setSub]         = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg]         = useState("");

  const load = () => {
    apiFetch("/subscriptions/me", { token })
      .then(setSub)
      .catch(e => setMsg(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // Check URL params for Stripe redirect
    const params = new URLSearchParams(window.location.search);
    if (params.get("success")) setMsg("✅ Subscription upgraded to Pro!");
    if (params.get("canceled")) setMsg("❌ Checkout canceled.");
    load();
  }, []);

  const upgrade = async () => {
    try {
      const data = await apiFetch("/subscriptions/checkout", { method: "POST", token });
      window.location.href = data.checkout_url;
    } catch (e) {
      setMsg(e.message);
    }
  };

  const cancel = async () => {
    if (!confirm("Cancel your Pro subscription?")) return;
    try {
      await apiFetch("/subscriptions/cancel", { method: "POST", token });
      setMsg("Subscription will be canceled at period end.");
      load();
    } catch (e) {
      setMsg(e.message);
    }
  };

  const isPro = sub?.plan === "pro" && sub?.status === "active";

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Billing & Subscription</h1>
      <p className="text-gray-500 text-sm mb-6">Manage your plan</p>

      {msg && (
        <div className={`mb-4 px-4 py-2 rounded text-sm ${
          msg.startsWith("✅") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
        }`}>{msg}</div>
      )}

      {loading ? <p className="text-gray-400">Loading...</p> : sub && (
        <div className="max-w-md">
          <div className={`rounded-2xl p-6 ${isPro ? "bg-indigo-600 text-white" : "bg-white shadow-sm"}`}>
            <div className="text-4xl mb-3">{isPro ? "⭐" : "🆓"}</div>
            <h2 className="text-xl font-bold capitalize">{sub.plan} Plan</h2>
            <div className={`inline-block text-xs px-2 py-1 rounded mt-1 ${
              isPro ? "bg-indigo-500" : "bg-gray-100 text-gray-600"
            }`}>{sub.status.toUpperCase()}</div>

            {sub.current_period_end && (
              <p className={`text-sm mt-3 ${isPro ? "text-indigo-200" : "text-gray-500"}`}>
                Renews: {new Date(sub.current_period_end).toLocaleDateString()}
              </p>
            )}

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span>✅</span>
                <span>{isPro ? "Unlimited course enrollments" : "Up to 2 course enrollments"}</span>
              </div>
              {!isPro && (
                <div className="flex items-center gap-2 text-gray-400">
                  <span>❌</span><span>Pro features locked</span>
                </div>
              )}
            </div>

            <div className="mt-6">
              {!isPro ? (
                <button onClick={upgrade}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-2 font-semibold text-sm transition">
                  Upgrade to Pro →
                </button>
              ) : (
                <button onClick={cancel}
                  className="w-full bg-white text-indigo-600 hover:bg-indigo-50 rounded-lg py-2 font-semibold text-sm transition">
                  Cancel Subscription
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
