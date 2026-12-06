import { useEffect, useState } from "react";
import api from "../../services/api";

function AgencyBookings() {
  const [bookings, setBookings] = useState([]);

  const [customers, setCustomers] = useState([]);
  const [tours, setTours] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [tourPackageId, setTourPackageId] = useState("");
  const [numberOfPeople, setNumberOfPeople] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        bookingResponse,
        customerResponse,
        tourResponse,
      ] = await Promise.all([
        api.get("/bookings/"),
        api.get("/customers/"),
        api.get("/tours/"),
      ]);

      setBookings(bookingResponse.data);
      setCustomers(customerResponse.data);
      setTours(tourResponse.data);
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
    fetchData();
  }, []);

  const handleCreateBooking = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !customerId ||
      !tourPackageId ||
      !numberOfPeople
    ) {
      setError(
        "Customer, tour and number of people are required"
      );
      return;
    }

    if (Number(numberOfPeople) < 1) {
      setError(
        "Number of people must be at least 1"
      );
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/bookings/", {
        customer_id: Number(customerId),
        tour_package_id: Number(tourPackageId),
        number_of_people: Number(numberOfPeople),
      });

      setCustomerId("");
      setTourPackageId("");
      setNumberOfPeople("");

      setSuccess("Booking created successfully");

      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to create booking"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (
    bookingId,
    newStatus
  ) => {
    setError("");
    setSuccess("");

    try {
      await api.patch(
        `/bookings/${bookingId}/status`,
        {
          status: newStatus,
        }
      );

      setSuccess("Booking status updated successfully");

      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to update booking status"
      );
    }
  };

  const handleCancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.post(
        `/bookings/${bookingId}/cancel`
      );

      setSuccess("Booking cancelled successfully");

      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to cancel booking"
      );
    }
  };

  const getCustomerName = (customerId) => {
    const customer = customers.find(
      (item) => item.id === customerId
    );

    return customer
      ? customer.user_id
        ? `Customer ${customer.id}`
        : `Customer ${customer.id}`
      : `Customer ${customerId}`;
  };

  const getTourName = (tourId) => {
    const tour = tours.find(
      (item) => item.id === tourId
    );

    return tour ? tour.title : `Tour ${tourId}`;
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Bookings
        </h1>

        <p className="text-gray-600 mt-2">
          View and manage customer tour bookings.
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
        <h2 className="text-xl font-semibold text-gray-800 mb-5">
          Create Booking
        </h2>

        <form onSubmit={handleCreateBooking}>
          {/* Customer */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Customer
            </label>

            <select
              value={customerId}
              onChange={(e) =>
                setCustomerId(e.target.value)
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            >
              <option value="">
                Select Customer
              </option>

              {customers.map((customer) => (
                <option
                  key={customer.id}
                  value={customer.id}
                >
                  Customer {customer.id}
                </option>
              ))}
            </select>
          </div>

          {/* Tour */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tour
            </label>

            <select
              value={tourPackageId}
              onChange={(e) =>
                setTourPackageId(e.target.value)
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            >
              <option value="">
                Select Tour
              </option>

              {tours.map((tour) => (
                <option
                  key={tour.id}
                  value={tour.id}
                >
                  {tour.title}
                </option>
              ))}
            </select>
          </div>

          {/* Number of People */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of People
            </label>

            <input
              type="number"
              min="1"
              value={numberOfPeople}
              onChange={(e) =>
                setNumberOfPeople(e.target.value)
              }
              placeholder="Enter number of people"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting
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
                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    ID
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Customer
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Tour
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    People
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Total Amount
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Paid Amount
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Remaining
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Status
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Actions
                  </th>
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
                      {getCustomerName(
                        booking.customer_id
                      )}
                    </td>

                    <td className="py-4 px-6">
                      {getTourName(
                        booking.tour_package_id
                      )}
                    </td>

                    <td className="py-4 px-6">
                      {booking.number_of_people}
                    </td>

                    <td className="py-4 px-6">
                      ₹
                      {Number(
                        booking.total_amount
                      ).toFixed(2)}
                    </td>

                    <td className="py-4 px-6">
                      ₹
                      {Number(
                        booking.paid_amount
                      ).toFixed(2)}
                    </td>

                    <td className="py-4 px-6">
                      ₹
                      {Number(
                        booking.remaining_amount
                      ).toFixed(2)}
                    </td>

                    <td className="py-4 px-6">
                      <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm">
                        {booking.booking_status}
                      </span>
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex flex-col gap-2">
                        <select
                          value={booking.booking_status}
                          onChange={(e) =>
                            handleStatusUpdate(
                              booking.id,
                              e.target.value
                            )
                          }
                          className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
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

                        {booking.booking_status !==
                          "Cancelled" && (
                          <button
                            onClick={() =>
                              handleCancelBooking(
                                booking.id
                              )
                            }
                            className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 text-sm"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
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

export default AgencyBookings;