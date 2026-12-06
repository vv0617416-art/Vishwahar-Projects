import { useEffect, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

function OwnerDashboard() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await API.get("/dashboard/owner", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setData(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { label: "Total Branches", value: data.total_branches ?? "—", icon: "🏪", color: "text-blue-600" },
    { label: "Total Employees", value: data.total_employees ?? "—", icon: "👥", color: "text-purple-600" },
    { label: "Total Orders", value: data.total_orders ?? "—", icon: "📋", color: "text-orange-600" },
    { label: "Total Revenue", value: data.total_revenue ? `₹${Number(data.total_revenue).toFixed(0)}` : "₹0", icon: "💰", color: "text-green-600" },
  ];

  const actions = [
    { label: "Manage Branches", path: "/branches", color: "bg-blue-600", icon: "🏪" },
    { label: "Manage Employees", path: "/employees", color: "bg-purple-600", icon: "👥" },
    { label: "Manage Menu", path: "/menu", color: "bg-orange-500", icon: "🍽️" },
    { label: "Manage Inventory", path: "/inventory", color: "bg-teal-600", icon: "📦" },
    { label: "View Orders", path: "/my-orders", color: "bg-green-600", icon: "📋" },
  ];

  return (
    <>
      <Navbar />
      <div className="bg-gray-50 min-h-screen p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Franchise Owner Dashboard</h1>
            <p className="text-gray-500 mt-1">Manage your restaurant franchise operations</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-gray-500 text-sm">{stat.label}</p>
                    <p className={`text-3xl font-bold mt-1 ${stat.color}`}>
                      {loading ? "..." : stat.value}
                    </p>
                  </div>
                  <span className="text-3xl">{stat.icon}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h2>
            <div className="flex flex-wrap gap-3">
              {actions.map((action) => (
                <button
                  key={action.path}
                  onClick={() => (window.location.href = action.path)}
                  className={`${action.color} text-white px-5 py-3 rounded-lg font-medium hover:opacity-90 transition flex items-center gap-2`}
                >
                  <span>{action.icon}</span>
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default OwnerDashboard;
