import { useEffect, useState } from "react";
import api from "../../services/api";

function BookingServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/booking-services/");

      setServices(response.data);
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
    fetchServices();
  }, []);

  const handleStatusUpdate = async (serviceId, status) => {
    try {
      setError("");
      setSuccess("");

      await api.patch(
        `/booking-services/${serviceId}/status`,
        {
          status: status,
        }
      );

      setSuccess(
        `Booking service #${serviceId} status updated to ${status}.`
      );

      await fetchServices();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to update booking service status"
      );
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Booking Services
        </h1>

        <p className="text-gray-600 mt-2">
          View booking services assigned to you.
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

      {/* Services */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Assigned Booking Services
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
                    Vendor ID
                  </th>

                  <th className="py-3 px-6">
                    Service Type
                  </th>

                  <th className="py-3 px-6">
                    Description
                  </th>

                  <th className="py-3 px-6">
                    Cost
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
                      {service.vendor_id}
                    </td>

                    <td className="py-4 px-6">
                      {service.service_type}
                    </td>

                    <td className="py-4 px-6">
                      {service.description || "-"}
                    </td>

                    <td className="py-4 px-6">
                      ₹
                      {Number(
                        service.cost || 0
                      ).toLocaleString("en-IN")}
                    </td>

                    {/* Current Status */}
                    <td className="py-4 px-6">
                      <span className="px-3 py-1 rounded-full bg-gray-100 text-sm">
                        {service.status}
                      </span>
                    </td>

                    {/* Update Status */}
                    <td className="py-4 px-6">
                      <select
                        value={service.status}
                        onChange={(e) =>
                          handleStatusUpdate(
                            service.id,
                            e.target.value
                          )
                        }
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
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

export default BookingServices;