import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import StatCard from "../../components/StatCard";
import Loader from "../../components/Loader";

export default function ClientDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/client/dashboard")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load dashboard"));
  }, []);

  if (error) return <div className="text-red-600 text-sm">{error}</div>;
  if (!data) return <Loader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Welcome, {data.client.name}</h1>
          <p className="text-sm text-slate-500">{data.client.email}</p>
        </div>
        <Link to="/client/projects/new" className="btn-primary">+ Post a Project</Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard label="Total Projects" value={data.total_projects} />
        <StatCard label="Active Projects" value={data.active_projects} accent="amber" />
        <StatCard label="Completed" value={data.completed_projects} accent="emerald" />
        <StatCard label="Contracts" value={data.total_contracts} />
        <StatCard label="Total Spent" value={`₹${data.total_spending}`} accent="emerald" />
      </div>

      <div className="card">
        <h2 className="font-semibold mb-2">Quick links</h2>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link className="btn-secondary" to="/client/projects">Manage My Projects</Link>
          <Link className="btn-secondary" to="/client/payments">Payment History</Link>
        </div>
      </div>
    </div>
  );
}
