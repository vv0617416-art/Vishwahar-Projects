import { useEffect, useState } from "react";
import api from "../../services/api";

function CustomerBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings/");
      setBookings(response.data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load bookings"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          My Bookings
        </h1>

        <p className="text-gray-600 mt-2">
          View your tour bookings and payment details.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Booking List */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Booking List
          </h2>
        </div>

        {loading ? (
          <div className="p-6">
            <p className="text-gray-600">
              Loading bookings...
            </p>
          </div>
        ) : bookings.length === 0 ? (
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
                  <th className="py-3 px-6">ID</th>
                  <th className="py-3 px-6">Tour Package ID</th>
                  <th className="py-3 px-6">People</th>
                  <th className="py-3 px-6">Total Amount</th>
                  <th className="py-3 px-6">Paid Amount</th>
                  <th className="py-3 px-6">Remaining</th>
                  <th className="py-3 px-6">Status</th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="py-4 px-6">
                      {booking.id}
                    </td>

                    <td className="py-4 px-6">
                      {booking.tour_package_id}
                    </td>

                    <td className="py-4 px-6">
                      {booking.number_of_people}
                    </td>

                    <td className="py-4 px-6">
                      ₹{Number(booking.total_amount).toFixed(2)}
                    </td>

                    <td className="py-4 px-6">
                      ₹{Number(booking.paid_amount).toFixed(2)}
                    </td>

                    <td className="py-4 px-6">
                      ₹{Number(booking.remaining_amount).toFixed(2)}
                    </td>

                    <td className="py-4 px-6">
                      {booking.booking_status}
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

export default CustomerBookings;