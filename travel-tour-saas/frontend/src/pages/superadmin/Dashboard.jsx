import { useEffect, useState } from "react";
import api from "../../services/api";

function Dashboard() {
  const [bookings, setBookings] = useState([]);
  const [tours, setTours] = useState([]);
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [
          bookingResponse,
          tourResponse,
          paymentResponse,
        ] = await Promise.all([
          api.get("/admin/booking-statistics"),
          api.get("/admin/tour-statistics"),
          api.get("/admin/payment-statistics"),
        ]);

        setBookings(bookingResponse.data);
        setTours(tourResponse.data);
        setPayments(paymentResponse.data);
      } catch (err) {
        setError(
          err.response?.data?.detail ||
            "Failed to load dashboard"
        );
      }
    };

    loadDashboard();
  }, []);

  const totalBookings = bookings.reduce(
    (sum, item) => sum + item.booking_count,
    0
  );

  const totalTours = tours.reduce(
    (sum, item) => sum + item.tour_count,
    0
  );

  const totalPayments = payments.reduce(
    (sum, item) => sum + Number(item.total_amount),
    0
  );

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800">
        Super Admin Dashboard
      </h1>

      <p className="text-gray-500 mt-1">
        Overview of your travel and tour platform.
      </p>

      {error && (
        <div className="mt-4 bg-red-100 text-red-700 p-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">

        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500">
            Total Bookings
          </p>

          <h2 className="text-3xl font-bold mt-2">
            {totalBookings}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500">
            Total Tours
          </p>

          <h2 className="text-3xl font-bold mt-2">
            {totalTours}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-500">
            Total Payments
          </p>

          <h2 className="text-3xl font-bold mt-2">
            ₹{totalPayments.toLocaleString()}
          </h2>
        </div>

      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">

        {/* Booking Statistics */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">
            Booking Statistics
          </h2>

          {bookings.map((item) => (
            <div
              key={item.status}
              className="flex justify-between border-b py-3"
            >
              <span>{item.status}</span>

              <span className="font-semibold">
                {item.booking_count}
              </span>
            </div>
          ))}
        </div>

        {/* Tour Statistics */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">
            Tour Statistics
          </h2>

          {tours.map((item) => (
            <div
              key={item.status}
              className="flex justify-between border-b py-3"
            >
              <span>{item.status}</span>

              <span className="font-semibold">
                {item.tour_count}
              </span>
            </div>
          ))}
        </div>

        {/* Payment Statistics */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">
            Payment Statistics
          </h2>

          {payments.map((item) => (
            <div
              key={item.status}
              className="flex justify-between border-b py-3"
            >
              <span>{item.status}</span>

              <span className="font-semibold">
                ₹{Number(item.total_amount).toLocaleString()}
              </span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

export default Dashboard;