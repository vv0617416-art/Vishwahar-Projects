import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import api from "../../services/api";

function AgentBookings() {
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [tours, setTours] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm();

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [bookingsResponse, customersResponse, toursResponse] =
        await Promise.all([
          api.get("/bookings/"),
          api.get("/customers/"),
          api.get("/tours/"),
        ]);

      setBookings(bookingsResponse.data);
      setCustomers(customersResponse.data);
      setTours(toursResponse.data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load booking data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onSubmit = async (data) => {
    try {
      setError("");
      setSuccess("");

      const payload = {
        customer_id: Number(data.customer_id),
        tour_package_id: Number(data.tour_package_id),
        number_of_people: Number(data.number_of_people),
      };

      await api.post("/bookings/", payload);

      setSuccess("Booking created successfully.");

      reset();

      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to create booking"
      );
    }
  };

  // Update booking status
  const handleStatusUpdate = async (bookingId, status) => {
    try {
      setError("");
      setSuccess("");

      await api.patch(`/bookings/${bookingId}/status`, {
        status: status,
      });

      setSuccess(
        `Booking #${bookingId} status updated to ${status}.`
      );

      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to update booking status"
      );
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Bookings
        </h1>

        <p className="text-gray-600 mt-2">
          Create and manage customer bookings.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="bg-green-100 text-green-700 px-4 py-3 rounded-lg mb-6">
          {success}
        </div>
      )}

      {/* Create Booking */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">
          Create Booking
        </h2>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
        >
          {/* Customer */}
          <div>
            <label className="block text-gray-700 mb-2">
              Customer
            </label>

            <select
              {...register("customer_id", {
                required: "Customer is required",
              })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">
                Select Customer
              </option>

              {customers.map((customer) => (
                <option
                  key={customer.id}
                  value={customer.id}
                >
                  Customer #{customer.id} - User #
                  {customer.user_id}
                </option>
              ))}
            </select>
          </div>

          {/* Tour */}
          <div>
            <label className="block text-gray-700 mb-2">
              Tour Package
            </label>

            <select
              {...register("tour_package_id", {
                required: "Tour package is required",
              })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">
                Select Tour
              </option>

              {tours.map((tour) => (
                <option
                  key={tour.id}
                  value={tour.id}
                >
                  {tour.title} - ₹
                  {Number(tour.price || 0).toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          {/* Number of People */}
          <div>
            <label className="block text-gray-700 mb-2">
              Number of People
            </label>

            <input
              type="number"
              min="1"
              placeholder="Enter number of people"
              {...register("number_of_people", {
                required: "Number of people is required",
                min: {
                  value: 1,
                  message: "At least 1 person is required",
                },
              })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {isSubmitting
              ? "Creating..."
              : "Create Booking"}
          </button>
        </form>
      </div>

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
                  <th className="py-3 px-6">
                    ID
                  </th>

                  <th className="py-3 px-6">
                    Customer ID
                  </th>

                  <th className="py-3 px-6">
                    Tour Package ID
                  </th>

                  <th className="py-3 px-6">
                    People
                  </th>

                  <th className="py-3 px-6">
                    Total Amount
                  </th>

                  <th className="py-3 px-6">
                    Paid Amount
                  </th>

                  <th className="py-3 px-6">
                    Remaining
                  </th>

                  <th className="py-3 px-6">
                    Status
                  </th>

                  <th className="py-3 px-6">
                    Update Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {bookings.map((booking) => {
                  const currentStatus =
                    booking.booking_status ||
                    booking.status;

                  return (
                    <tr
                      key={booking.id}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="py-4 px-6">
                        {booking.id}
                      </td>

                      <td className="py-4 px-6">
                        {booking.customer_id}
                      </td>

                      <td className="py-4 px-6">
                        {booking.tour_package_id}
                      </td>

                      <td className="py-4 px-6">
                        {booking.number_of_people}
                      </td>

                      <td className="py-4 px-6">
                        ₹
                        {Number(
                          booking.total_amount || 0
                        ).toFixed(2)}
                      </td>

                      <td className="py-4 px-6">
                        ₹
                        {Number(
                          booking.paid_amount || 0
                        ).toFixed(2)}
                      </td>

                      <td className="py-4 px-6">
                        ₹
                        {Number(
                          booking.remaining_amount || 0
                        ).toFixed(2)}
                      </td>

                      {/* Current Status */}
                      <td className="py-4 px-6">
                        <span className="px-3 py-1 rounded-full text-sm bg-gray-100">
                          {currentStatus}
                        </span>
                      </td>

                      {/* Update Status */}
                      <td className="py-4 px-6">
                        <select
                          value={currentStatus}
                          onChange={(e) =>
                            handleStatusUpdate(
                              booking.id,
                              e.target.value
                            )
                          }
                          className="border border-gray-300 rounded-lg px-3 py-2"
                        >
                          <option value="Pending">
                            Pending
                          </option>

                          <option value="Confirmed">
                            Confirmed
                          </option>

                          <option value="Completed">
                            Completed
                          </option>

                          <option value="Cancelled">
                            Cancelled
                          </option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AgentBookings;