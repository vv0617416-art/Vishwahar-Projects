import { useEffect, useState } from "react";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import Loader from "../../components/Loader";

export default function AdminContracts() {
  const [contracts, setContracts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/contracts").then((res) => setContracts(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load contracts"));
  }, []);

  if (error) return <div className="text-red-600 text-sm">{error}</div>;
  if (!contracts) return <Loader />;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">All Contracts</h1>
      <div className="grid gap-3">
        {contracts.map((c) => (
          <div key={c.id} className="card flex items-center justify-between">
            <div>
              <p className="font-medium">Contract #{c.id} — Project #{c.project_id}</p>
              <p className="text-xs text-slate-400">Client #{c.client_id} · Freelancer #{c.freelancer_id} · ₹{c.total_amount}</p>
            </div>
            <StatusBadge status={c.status} />
          </div>
        ))}
        {contracts.length === 0 && <p className="text-sm text-slate-400">No contracts yet.</p>}
      </div>
    </div>
  );
}
