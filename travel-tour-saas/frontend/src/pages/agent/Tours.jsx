import { useEffect, useState } from "react";
import api from "../../services/api";

function AgentTours() {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTours = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/tours/");
      setTours(response.data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load tours"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTours();
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Tours
        </h1>

        <p className="text-gray-600 mt-2">
          View available tours in your agency.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Tour List */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Tour Packages
          </h2>
        </div>

        {loading ? (
          <div className="p-6">
            <p className="text-gray-600">
              Loading tours...
            </p>
          </div>
        ) : tours.length === 0 ? (
          <div className="p-6">
            <p className="text-gray-500">
              No tours found.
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
                    Title
                  </th>

                  <th className="py-3 px-6">
                    Destination ID
                  </th>

                  <th className="py-3 px-6">
                    Price
                  </th>

                  <th className="py-3 px-6">
                    Duration
                  </th>

                  <th className="py-3 px-6">
                    Max Capacity
                  </th>

                  <th className="py-3 px-6">
                    Available Slots
                  </th>

                  <th className="py-3 px-6">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {tours.map((tour) => (
                  <tr
                    key={tour.id}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="py-4 px-6">
                      {tour.id}
                    </td>

                    <td className="py-4 px-6 font-medium">
                      {tour.title}
                    </td>

                    <td className="py-4 px-6">
                      {tour.destination_id}
                    </td>

                    <td className="py-4 px-6">
                      ₹{Number(tour.price).toFixed(2)}
                    </td>

                    <td className="py-4 px-6">
                      {tour.duration_days} days
                    </td>

                    <td className="py-4 px-6">
                      {tour.max_capacity}
                    </td>

                    <td className="py-4 px-6">
                      {tour.available_slots}
                    </td>

                    <td className="py-4 px-6">
                      {tour.status}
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

export default AgentTours;