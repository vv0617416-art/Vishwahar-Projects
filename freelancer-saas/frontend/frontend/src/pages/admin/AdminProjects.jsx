import { useEffect, useState } from "react";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import Loader from "../../components/Loader";

export default function AdminProjects() {
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/projects").then((res) => setProjects(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load projects"));
  }, []);

  if (error) return <div className="text-red-600 text-sm">{error}</div>;
  if (!projects) return <Loader />;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">All Projects</h1>
      <div className="grid gap-3">
        {projects.map((p) => (
          <div key={p.id} className="card flex items-center justify-between">
            <div>
              <p className="font-medium">{p.title}</p>
              <p className="text-xs text-slate-400">Client #{p.client_id} · ₹{p.budget_min}-{p.budget_max}</p>
            </div>
            <StatusBadge status={p.status} />
          </div>
        ))}
      </div>
    </div>
  );
}
