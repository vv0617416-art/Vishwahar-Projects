import { useEffect, useState } from "react";
import api from "../../services/api";

function AgencyDashboard() {
  const [bookingStats, setBookingStats] = useState([]);
  const [tourStats, setTourStats] = useState([]);
  const [paymentStats, setPaymentStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [bookingResponse, tourResponse, paymentResponse] =
          await Promise.all([
            api.get("/admin/booking-statistics"),
            api.get("/admin/tour-statistics"),
            api.get("/admin/payment-statistics"),
          ]);

        setBookingStats(bookingResponse.data);
        setTourStats(tourResponse.data);
        setPaymentStats(paymentResponse.data);
      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const totalBookings = bookingStats.reduce(
    (sum, item) => sum + item.booking_count,
    0
  );

  const totalTours = tourStats.reduce(
    (sum, item) => sum + item.tour_count,
    0
  );

  const totalRevenue = paymentStats.reduce(
    (sum, item) => sum + Number(item.total_amount || 0),
    0
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-600 text-lg">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Agency Admin Dashboard
        </h1>

        <p className="text-gray-600 mt-2">
          Welcome back! Here's the overview of your agency.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

        {/* Bookings */}
        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500 text-sm">
            Total Bookings
          </p>

          <h2 className="text-3xl font-bold text-gray-800 mt-2">
            {totalBookings}
          </h2>
        </div>

        {/* Tours */}
        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500 text-sm">
            Total Tours
          </p>

          <h2 className="text-3xl font-bold text-gray-800 mt-2">
            {totalTours}
          </h2>
        </div>

        {/* Revenue */}
        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500 text-sm">
            Total Revenue
          </p>

          <h2 className="text-3xl font-bold text-gray-800 mt-2">
            ₹{totalRevenue.toFixed(2)}
          </h2>
        </div>
      </div>

      {/* Booking Statistics */}
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Booking Statistics
        </h2>

        {bookingStats.length === 0 ? (
          <p className="text-gray-500">
            No booking statistics available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b">
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Booking Count</th>
                </tr>
              </thead>

              <tbody>
                {bookingStats.map((item) => (
                  <tr key={item.status} className="border-b">
                    <td className="py-3 px-4">
                      {item.status}
                    </td>

                    <td className="py-3 px-4">
                      {item.booking_count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Tour Statistics */}
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Tour Statistics
        </h2>

        {tourStats.length === 0 ? (
          <p className="text-gray-500">
            No tour statistics available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b">
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Tour Count</th>
                </tr>
              </thead>

              <tbody>
                {tourStats.map((item) => (
                  <tr key={item.status} className="border-b">
                    <td className="py-3 px-4">
                      {item.status}
                    </td>

                    <td className="py-3 px-4">
                      {item.tour_count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payment Statistics */}
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Payment Statistics
        </h2>

        {paymentStats.length === 0 ? (
          <p className="text-gray-500">
            No payment statistics available.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b">
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Total Amount</th>
                </tr>
              </thead>

              <tbody>
                {paymentStats.map((item) => (
                  <tr key={item.status} className="border-b">
                    <td className="py-3 px-4">
                      {item.status}
                    </td>

                    <td className="py-3 px-4">
                      ₹{Number(item.total_amount || 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AgencyDashboard;