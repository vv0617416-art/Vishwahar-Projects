import { useEffect, useState } from "react";
import api from "../../services/api";

function AgencyDestinations() {
  const [destinations, setDestinations] = useState([]);

  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchDestinations = async () => {
    try {
      const response = await api.get("/destinations/");
      setDestinations(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load destinations"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDestinations();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Destination name is required");
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/destinations/", {
        name: name.trim(),
        country: country.trim(),
        latitude: Number(latitude),
        longitude: Number(longitude),
        description: description.trim(),
      });

      setName("");
      setCountry("");
      setLatitude("");
      setLongitude("");
      setDescription("");

      setSuccess("Destination created successfully");

      fetchDestinations();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to create destination"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Destinations
        </h1>

        <p className="text-gray-600 mt-2">
          Manage travel destinations.
        </p>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-100 text-green-700 px-4 py-3 rounded-lg mb-6">
          {success}
        </div>
      )}

      {/* Create Destination */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">
          Create Destination
        </h2>

        <form onSubmit={handleSubmit}>
          {/* Destination Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Destination Name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter destination name"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Country */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Country
            </label>

            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Enter country"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Latitude */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Latitude
            </label>

            <input
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="Enter latitude"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Longitude */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Longitude
            </label>

            <input
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="Enter longitude"
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Description */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter destination description"
              rows="4"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Creating..." : "Create Destination"}
          </button>
        </form>
      </div>

      {/* Destination List */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Destination List
          </h2>
        </div>

        {loading ? (
          <div className="p-6">
            <p className="text-gray-600">
              Loading destinations...
            </p>
          </div>
        ) : destinations.length === 0 ? (
          <div className="p-6">
            <p className="text-gray-500">
              No destinations found.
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
                    Name
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Country
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Latitude
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Longitude
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Description
                  </th>
                </tr>
              </thead>

              <tbody>
                {destinations.map((destination) => (
                  <tr
                    key={destination.id}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="py-4 px-6">
                      {destination.id}
                    </td>

                    <td className="py-4 px-6 font-medium text-gray-800">
                      {destination.name}
                    </td>

                    <td className="py-4 px-6">
                      {destination.country || "-"}
                    </td>

                    <td className="py-4 px-6">
                      {destination.latitude ?? "-"}
                    </td>

                    <td className="py-4 px-6">
                      {destination.longitude ?? "-"}
                    </td>

                    <td className="py-4 px-6 text-gray-600">
                      {destination.description || "-"}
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

export default AgencyDestinations;