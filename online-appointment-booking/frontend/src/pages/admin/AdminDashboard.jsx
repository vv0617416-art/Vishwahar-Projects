import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../services/api";

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const response = await api.get("/admin/dashboard");
      setDashboard(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg text-slate-600">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-7xl mx-auto">

        <h1 className="text-3xl font-bold text-slate-800 mb-2">
          Admin Dashboard
        </h1>

        <p className="text-slate-500 mb-8">
          Overview of your appointment booking system
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">

          <div className="bg-white rounded-xl shadow p-6">
            <p className="text-sm text-slate-500">
              Total Services
            </p>
            <h2 className="text-3xl font-bold text-blue-600 mt-2">
              {dashboard.total_services}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <p className="text-sm text-slate-500">
              Total Appointments
            </p>
            <h2 className="text-3xl font-bold text-indigo-600 mt-2">
              {dashboard.total_appointments}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <p className="text-sm text-slate-500">
              Completed
            </p>
            <h2 className="text-3xl font-bold text-green-600 mt-2">
              {dashboard.completed_appointments}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <p className="text-sm text-slate-500">
              Cancelled
            </p>
            <h2 className="text-3xl font-bold text-red-600 mt-2">
              {dashboard.cancelled_appointments}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <p className="text-sm text-slate-500">
              Total Revenue
            </p>
            <h2 className="text-3xl font-bold text-emerald-600 mt-2">
              ₹{Number(dashboard.total_revenue).toFixed(2)}
            </h2>
          </div>

        </div>

      </div>
    </div>
  );
}

export default AdminDashboard;