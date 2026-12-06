import { useEffect, useState } from "react";
import api from "../../services/api";

function Dashboard() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/booking-services/");

      setServices(response.data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalServices = services.length;

  const pendingServices = services.filter(
    (service) =>
      service.status?.toLowerCase() === "pending"
  ).length;

  const confirmedServices = services.filter(
    (service) =>
      service.status?.toLowerCase() === "confirmed"
  ).length;

  const completedServices = services.filter(
    (service) =>
      service.status?.toLowerCase() === "completed"
  ).length;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Vendor Dashboard
        </h1>

        <p className="text-gray-600 mt-2">
          Welcome back! Here's an overview of your booking
          services.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-600">
            Loading dashboard...
          </p>
        </div>
      ) : (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

            {/* Total Services */}
            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-sm text-gray-500">
                Total Services
              </p>

              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {totalServices}
              </h2>
            </div>

            {/* Pending */}
            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-sm text-gray-500">
                Pending Services
              </p>

              <h2 className="text-3xl font-bold text-yellow-600 mt-2">
                {pendingServices}
              </h2>
            </div>

            {/* Confirmed */}
            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-sm text-gray-500">
                Confirmed Services
              </p>

              <h2 className="text-3xl font-bold text-green-600 mt-2">
                {confirmedServices}
              </h2>
            </div>

            {/* Completed */}
            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-sm text-gray-500">
                Completed Services
              </p>

              <h2 className="text-3xl font-bold text-blue-600 mt-2">
                {completedServices}
              </h2>
            </div>
          </div>

          {/* Recent Services */}
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-800">
                Booking Services
              </h2>
            </div>

            {services.length === 0 ? (
              <div className="p-6">
                <p className="text-gray-500">
                  No booking services found.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="py-3 px-6">
                        ID
                      </th>

                      <th className="py-3 px-6">
                        Booking ID
                      </th>

                      <th className="py-3 px-6">
                        Service Type
                      </th>

                      <th className="py-3 px-6">
                        Cost
                      </th>

                      <th className="py-3 px-6">
                        Status
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {services.slice(0, 5).map((service) => (
                      <tr
                        key={service.id}
                        className="border-b hover:bg-gray-50"
                      >
                        <td className="py-4 px-6">
                          {service.id}
                        </td>

                        <td className="py-4 px-6">
                          {service.booking_id}
                        </td>

                        <td className="py-4 px-6">
                          {service.service_type}
                        </td>

                        <td className="py-4 px-6">
                          ₹
                          {Number(
                            service.cost || 0
                          ).toLocaleString("en-IN")}
                        </td>

                        <td className="py-4 px-6">
                          <span className="px-3 py-1 rounded-full bg-gray-100 text-sm">
                            {service.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;