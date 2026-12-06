import { useEffect, useState } from "react";
import api from "../../api/axios";
import StatCard from "../../components/StatCard";
import Loader from "../../components/Loader";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/analytics").then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load analytics"));
  }, []);

  if (error) return <div className="text-red-600 text-sm">{error}</div>;
  if (!data) return <Loader />;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Platform Analytics</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={data.total_users} />
        <StatCard label="Clients" value={data.total_clients} />
        <StatCard label="Freelancers" value={data.total_freelancers} />
        <StatCard label="Active Projects" value={data.active_projects} accent="amber" />
        <StatCard label="Completed Projects" value={data.completed_projects} accent="emerald" />
        <StatCard label="Active Contracts" value={data.active_contracts} />
        <StatCard label="Platform Revenue" value={`₹${data.platform_revenue}`} accent="emerald" />
      </div>
    </div>
  );
}
