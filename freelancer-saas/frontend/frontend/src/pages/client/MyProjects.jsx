import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import StatusBadge from "../../components/StatusBadge";
import Loader from "../../components/Loader";

export default function MyProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/projects/")
      .then((res) => setProjects(res.data.filter((p) => p.client_id === user.user_id)))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load projects"));
  }, [user.user_id]);

  if (error) return <div className="text-red-600 text-sm">{error}</div>;
  if (!projects) return <Loader />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">My Projects</h1>
        <Link to="/client/projects/new" className="btn-primary">+ Post a Project</Link>
      </div>

      {projects.length === 0 && (
        <div className="card text-center text-slate-500 py-10">
          No projects yet. Create your first project to get started.
        </div>
      )}

      <div className="grid gap-4">
        {projects.map((p) => (
          <Link to={`/client/projects/${p.id}`} key={p.id} className="card hover:border-brand-400 transition block">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-slate-800">{p.title}</h3>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">{p.description}</p>
                <p className="text-xs text-slate-400 mt-2">
                  Budget: ₹{p.budget_min} - ₹{p.budget_max} · Deadline: {p.deadline}
                </p>
              </div>
              <StatusBadge status={p.status} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
