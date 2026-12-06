import { useEffect, useState } from "react";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import Loader from "../../components/Loader";

export default function ClientPayments() {
  const [payments, setPayments] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    api.get("/payments/history").then((res) => setPayments(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load payments"));
  };

  useEffect(load, []);

  const refund = async (id) => {
    if (!confirm("Request refund for this payment?")) return;
    try {
      await api.post(`/payments/${id}/refund`);
      load();
    } catch (err) {
      alert(err.response?.data?.detail || "Refund failed");
    }
  };

  if (error) return <div className="text-red-600 text-sm">{error}</div>;
  if (!payments) return <Loader />;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Payment History</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b border-slate-100">
              <th className="py-2">Payment ID</th>
              <th>Milestone</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Stripe ID</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="border-b border-slate-50">
                <td className="py-2">{p.id}</td>
                <td>#{p.milestone_id}</td>
                <td>₹{p.amount}</td>
                <td><StatusBadge status={p.status} /></td>
                <td className="text-xs text-slate-400">{p.stripe_payment_id}</td>
                <td>
                  {p.status === "Successful" && (
                    <button className="btn-secondary !py-1 !px-2 text-xs" onClick={() => refund(p.id)}>Refund</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {payments.length === 0 && <p className="text-sm text-slate-400 text-center py-6">No payments yet.</p>}
      </div>
    </div>
  );
}
