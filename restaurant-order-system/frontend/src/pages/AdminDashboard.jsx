import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);

      const response = await api.get("/analytics/dashboard");

      setAnalytics(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to load admin analytics"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-lg text-gray-600">
          Loading admin dashboard...
        </p>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-red-500">
          Unable to load dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-bold text-gray-800">
            Admin Dashboard
          </h1>

          <p className="text-gray-500 mt-2">
            Restaurant overview and analytics
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          <div className="bg-white rounded-xl shadow-sm p-6">
            <p className="text-gray-500">
              Total Orders
            </p>

            <h2 className="text-3xl font-bold text-gray-800 mt-2">
              {analytics.total_orders}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <p className="text-gray-500">
              Total Revenue
            </p>

            <h2 className="text-3xl font-bold text-green-600 mt-2">
              ₹{analytics.total_revenue}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <p className="text-gray-500">
              Total Reservations
            </p>

            <h2 className="text-3xl font-bold text-blue-600 mt-2">
              {analytics.total_reservations}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <p className="text-gray-500">
              Top Selling Item
            </p>

            <h2 className="text-xl font-bold text-orange-600 mt-2">
              {analytics.top_selling_item
                ? analytics.top_selling_item.name
                : "No data"}
            </h2>

            {analytics.top_selling_item && (
              <p className="text-sm text-gray-500 mt-1">
                Sold:{" "}
                {analytics.top_selling_item.total_quantity}
              </p>
            )}
          </div>

        </div>

        {/* Orders By Status */}
        <div className="bg-white rounded-xl shadow-sm p-6 mt-8">

          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Orders By Status
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">

            {Object.entries(
              analytics.orders_by_status || {}
            ).map(([status, count]) => (

              <div
                key={status}
                className="border rounded-xl p-5 text-center"
              >

                <p className="text-sm font-semibold text-gray-500">
                  {status.replaceAll("_", " ")}
                </p>

                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {count}
                </p>

              </div>

            ))}

          </div>

        </div>

        {/* Top Selling Item */}
        <div className="bg-white rounded-xl shadow-sm p-6 mt-8">

          <h2 className="text-2xl font-bold text-gray-800">
            Top Selling Menu Item
          </h2>

          {analytics.top_selling_item ? (
            <div className="mt-5 border rounded-xl p-5">

              <p className="text-lg font-bold text-gray-800">
                {analytics.top_selling_item.name}
              </p>

              <p className="text-gray-500 mt-2">
                Menu Item ID:{" "}
                {analytics.top_selling_item.menu_item_id}
              </p>

              <p className="text-orange-600 font-semibold mt-2">
                Total Sold:{" "}
                {analytics.top_selling_item.total_quantity}
              </p>

            </div>
          ) : (
            <p className="text-gray-500 mt-4">
              No sales data available.
            </p>
          )}

        </div>

      </div>
    </div>
  );
}

export default AdminDashboard;