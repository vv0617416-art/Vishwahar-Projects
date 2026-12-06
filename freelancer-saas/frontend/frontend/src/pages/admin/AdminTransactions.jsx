import { useEffect, useState } from "react";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import Loader from "../../components/Loader";

export default function AdminTransactions() {
  const [payments, setPayments] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/transactions").then((res) => setPayments(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load transactions"));
  }, []);

  if (error) return <div className="text-red-600 text-sm">{error}</div>;
  if (!payments) return <Loader />;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">All Transactions</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b border-slate-100">
              <th className="py-2">ID</th><th>Milestone</th><th>Payer</th><th>Amount</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="border-b border-slate-50">
                <td className="py-2">{p.id}</td>
                <td>#{p.milestone_id}</td>
                <td>#{p.payer_id}</td>
                <td>₹{p.amount}</td>
                <td><StatusBadge status={p.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {payments.length === 0 && <p className="text-sm text-slate-400 text-center py-6">No transactions yet.</p>}
      </div>
    </div>
  );
}
