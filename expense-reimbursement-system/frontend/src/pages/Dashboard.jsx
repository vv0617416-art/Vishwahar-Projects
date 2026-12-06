import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const response = await api.get("/dashboard/stats");
      setStats(response.data);
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Failed to load dashboard statistics";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-600 text-lg">
          Loading dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Dashboard
          </h1>

          <p className="text-gray-500 mt-2">
            Welcome to Expense & Reimbursement Management System.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Total Expenses */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-500 text-sm">
              Total Expenses
            </p>

            <h2 className="text-3xl font-bold text-gray-800 mt-2">
              {stats?.total_expenses ?? 0}
            </h2>
          </div>

          {/* Total Amount */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-500 text-sm">
              Total Amount
            </p>

            <h2 className="text-3xl font-bold text-gray-800 mt-2">
              ₹{stats?.total_amount ?? 0}
            </h2>
          </div>

          {/* Pending */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-500 text-sm">
              Pending Expenses
            </p>

            <h2 className="text-3xl font-bold text-yellow-600 mt-2">
              {stats?.pending_expenses ?? 0}
            </h2>
          </div>

          {/* Approved */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-500 text-sm">
              Approved Expenses
            </p>

            <h2 className="text-3xl font-bold text-blue-600 mt-2">
              {stats?.approved_expenses ?? 0}
            </h2>
          </div>

          {/* Rejected */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-500 text-sm">
              Rejected Expenses
            </p>

            <h2 className="text-3xl font-bold text-red-600 mt-2">
              {stats?.rejected_expenses ?? 0}
            </h2>
          </div>

          {/* Paid */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-500 text-sm">
              Paid Expenses
            </p>

            <h2 className="text-3xl font-bold text-green-600 mt-2">
              {stats?.paid_expenses ?? 0}
            </h2>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Dashboard;