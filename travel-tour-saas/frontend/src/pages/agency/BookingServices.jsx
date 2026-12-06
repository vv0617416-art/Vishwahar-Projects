import { useEffect, useState } from "react";
import api from "../../services/api";

function AgencyBookingServices() {
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [vendors, setVendors] = useState([]);

  const [bookingId, setBookingId] = useState("");
  const [vendorId, setVendorId] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [serviceDate, setServiceDate] = useState("");
  const [cost, setCost] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);

      const [servicesResponse, bookingsResponse, vendorsResponse] =
        await Promise.all([
          api.get("/booking-services/"),
          api.get("/bookings/"),
          api.get("/vendors/"),
        ]);

      setServices(servicesResponse.data);
      setBookings(bookingsResponse.data);
      setVendors(vendorsResponse.data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load booking services"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !bookingId ||
      !vendorId ||
      !serviceType.trim() ||
      !serviceDate ||
      !cost
    ) {
      setError("Please fill all fields");
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/booking-services/", {
        booking_id: Number(bookingId),
        vendor_id: Number(vendorId),
        service_type: serviceType.trim(),
        service_date: serviceDate,
        cost: Number(cost),
      });

      setBookingId("");
      setVendorId("");
      setServiceType("");
      setServiceDate("");
      setCost("");

      setSuccess("Booking service created successfully");

      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to create booking service"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (serviceId, status) => {
    setError("");
    setSuccess("");

    try {
      await api.patch(
        `/booking-services/${serviceId}/status`,
        {
          status: status,
        }
      );

      setSuccess(
        "Booking service status updated successfully"
      );

      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to update booking service status"
      );
    }
  };

  const getVendorName = (vendorId) => {
    const vendor = vendors.find(
      (item) => item.id === vendorId
    );

    return vendor
      ? vendor.company_name
      : `Vendor #${vendorId}`;
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Booking Services
        </h1>

        <p className="text-gray-600 mt-2">
          Assign services to bookings and vendors.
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

      {/* Create Booking Service */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">
          Create Booking Service
        </h2>

        <form onSubmit={handleSubmit}>
          {/* Booking */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Booking
            </label>

            <select
              value={bookingId}
              onChange={(e) => setBookingId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            >
              <option value="">
                Select Booking
              </option>

              {bookings.map((booking) => (
                <option
                  key={booking.id}
                  value={booking.id}
                >
                  Booking #{booking.id}
                </option>
              ))}
            </select>
          </div>

          {/* Vendor */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vendor
            </label>

            <select
              value={vendorId}
              onChange={(e) => setVendorId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            >
              <option value="">
                Select Vendor
              </option>

              {vendors.map((vendor) => (
                <option
                  key={vendor.id}
                  value={vendor.id}
                >
                  {vendor.company_name}
                </option>
              ))}
            </select>
          </div>

          {/* Service Type */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Service Type
            </label>

            <input
              type="text"
              value={serviceType}
              onChange={(e) =>
                setServiceType(e.target.value)
              }
              placeholder="Example: Transport, Hotel, Guide"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            />
          </div>

          {/* Service Date */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Service Date
            </label>

            <input
              type="date"
              value={serviceDate}
              onChange={(e) =>
                setServiceDate(e.target.value)
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
            />
          </div>

          {/* Cost */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cost
            </label>

            <input
              type="number"
              min="0"
              step="0.01"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              placeholder="Enter service cost"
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
              : "Create Booking Service"}
          </button>
        </form>
      </div>

      {/* Booking Services List */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Booking Service List
          </h2>
        </div>

        {loading ? (
          <div className="p-6">
            <p className="text-gray-600">
              Loading booking services...
            </p>
          </div>
        ) : services.length === 0 ? (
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
                    Vendor
                  </th>

                  <th className="py-3 px-6">
                    Service Type
                  </th>

                  <th className="py-3 px-6">
                    Service Date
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
                {services.map((service) => (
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
                      {getVendorName(service.vendor_id)}
                    </td>

                    <td className="py-4 px-6">
                      {service.service_type}
                    </td>

                    <td className="py-4 px-6">
                      {service.service_date}
                    </td>

                    <td className="py-4 px-6">
                      ₹{Number(service.cost).toFixed(2)}
                    </td>

                    <td className="py-4 px-6">
                      <select
                        value={service.status}
                        onChange={(e) =>
                          handleStatusUpdate(
                            service.id,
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

export default AgencyBookingServices;