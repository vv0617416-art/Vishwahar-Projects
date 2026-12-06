import { useEffect, useState } from "react";
import api from "../../services/api";

function Dashboard() {
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch customer bookings
      const bookingsResponse = await api.get("/bookings/");
      const customerBookings = bookingsResponse.data;

      setBookings(customerBookings);

      // Fetch payments for customer bookings
      const paymentList = [];

      for (const booking of customerBookings) {
        try {
          const response = await api.get(
            `/payments/booking/${booking.id}`
          );

          if (Array.isArray(response.data)) {
            paymentList.push(...response.data);
          }
        } catch (err) {
          console.error(
            `Payment fetch failed for booking ${booking.id}`,
            err
          );
        }
      }

      setPayments(paymentList);

      // Fetch documents for customer bookings
      const documentList = [];

      for (const booking of customerBookings) {
        try {
          const response = await api.get(
            `/documents/booking/${booking.id}`
          );

          if (Array.isArray(response.data)) {
            documentList.push(...response.data);
          }
        } catch (err) {
          console.error(
            `Document fetch failed for booking ${booking.id}`,
            err
          );
        }
      }

      setDocuments(documentList);

      // Fetch customer reviews
      try {
        const reviewsResponse = await api.get("/reviews/");

        setReviews(reviewsResponse.data);
      } catch (err) {
        console.error("Review fetch failed", err);
      }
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

  const confirmedBookings = bookings.filter(
    (booking) =>
      (booking.status || booking.booking_status) === "Confirmed"
  ).length;

  const completedBookings = bookings.filter(
    (booking) =>
      (booking.status || booking.booking_status) === "Completed"
  ).length;

  const pendingBookings = bookings.filter(
    (booking) =>
      (booking.status || booking.booking_status) === "Pending"
  ).length;

  const totalPayments = payments.reduce(
    (total, payment) =>
      total + Number(payment.amount || 0),
    0
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Customer Dashboard
        </h1>

        <p className="text-gray-600 mt-2">
          Welcome back! Here's an overview of your travel
          bookings.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-600">
            Loading dashboard...
          </p>
        </div>
      ) : (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">

            {/* Total Bookings */}
            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-sm text-gray-500">
                Total Bookings
              </p>

              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {bookings.length}
              </h2>
            </div>

            {/* Confirmed */}
            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-sm text-gray-500">
                Confirmed
              </p>

              <h2 className="text-3xl font-bold text-green-600 mt-2">
                {confirmedBookings}
              </h2>
            </div>

            {/* Pending */}
            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-sm text-gray-500">
                Pending
              </p>

              <h2 className="text-3xl font-bold text-yellow-600 mt-2">
                {pendingBookings}
              </h2>
            </div>

            {/* Completed */}
            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-sm text-gray-500">
                Completed
              </p>

              <h2 className="text-3xl font-bold text-blue-600 mt-2">
                {completedBookings}
              </h2>
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-sm text-gray-500">
                My Reviews
              </p>

              <h2 className="text-3xl font-bold text-purple-600 mt-2">
                {reviews.length}
              </h2>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="bg-white rounded-xl shadow p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-800">
              Payment Summary
            </h2>

            <div className="mt-4">
              <p className="text-sm text-gray-500">
                Total Payments
              </p>

              <p className="text-3xl font-bold text-green-600 mt-1">
                ₹{totalPayments.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          {/* Recent Bookings */}
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-800">
                Recent Bookings
              </h2>
            </div>

            {bookings.length === 0 ? (
              <div className="p-6">
                <p className="text-gray-500">
                  No bookings found.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="py-3 px-6">
                        Booking ID
                      </th>

                      <th className="py-3 px-6">
                        Tour Package
                      </th>

                      <th className="py-3 px-6">
                        Travelers
                      </th>

                      <th className="py-3 px-6">
                        Status
                      </th>

                      <th className="py-3 px-6">
                        Total Amount
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.slice(0, 5).map((booking) => (
                      <tr
                        key={booking.id}
                        className="border-b hover:bg-gray-50"
                      >
                        <td className="py-4 px-6">
                          #{booking.id}
                        </td>

                        <td className="py-4 px-6">
                          {booking.tour_package_id}
                        </td>

                        <td className="py-4 px-6">
                          {booking.number_of_travelers}
                        </td>

                        <td className="py-4 px-6">
                          <span className="px-3 py-1 rounded-full text-sm bg-gray-100">
                            {booking.status ||
                              booking.booking_status ||
                              "-"}
                          </span>
                        </td>

                        <td className="py-4 px-6">
                          ₹
                          {Number(
                            booking.total_amount || 0
                          ).toLocaleString("en-IN")}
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