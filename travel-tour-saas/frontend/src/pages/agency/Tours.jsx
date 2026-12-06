import { useEffect, useState } from "react";
import api from "../../services/api";

function AgencyTours() {
  const [tours, setTours] = useState([]);
  const [destinations, setDestinations] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [price, setPrice] = useState("");
  const [durationDays, setDurationDays] = useState("");
  const [maxCapacity, setMaxCapacity] = useState("");
  const [status, setStatus] = useState("Draft");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingTourId, setEditingTourId] = useState(null);

  const fetchData = async () => {
    try {
      const [tourResponse, destinationResponse] = await Promise.all([
        api.get("/tours/"),
        api.get("/destinations/"),
      ]);

      setTours(tourResponse.data);
      setDestinations(destinationResponse.data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load tours and destinations"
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
      !title.trim() ||
      !destinationId ||
      !price ||
      !durationDays ||
      !maxCapacity
    ) {
      setError("Please fill all required fields");
      return;
    }

    setSubmitting(true);

    try {
      const tourData = {
        title: title.trim(),
        description: description.trim(),
        destination_id: Number(destinationId),
        price: Number(price),
        duration_days: Number(durationDays),
        max_capacity: Number(maxCapacity),
        status,
      };

      if (editingTourId) {
        await api.put(`/tours/${editingTourId}`, tourData);

        setSuccess("Tour updated successfully");
      } else {
        await api.post("/tours/", tourData);

        setSuccess("Tour created successfully");
      }

      resetForm();
      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          (editingTourId
            ? "Failed to update tour"
            : "Failed to create tour")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (tour) => {
    setEditingTourId(tour.id);

    setTitle(tour.title || "");
    setDescription(tour.description || "");
    setDestinationId(tour.destination_id || "");
    setPrice(tour.price || "");
    setDurationDays(tour.duration_days || "");
    setMaxCapacity(tour.max_capacity || "");
    setStatus(tour.status || "Draft");

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (tourId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this tour?"
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.delete(`/tours/${tourId}`);

      setSuccess("Tour deleted successfully");

      if (editingTourId === tourId) {
        resetForm();
      }

      await fetchData();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail || "Failed to delete tour"
      );
    }
  };

  const resetForm = () => {
    setEditingTourId(null);
    setTitle("");
    setDescription("");
    setDestinationId("");
    setPrice("");
    setDurationDays("");
    setMaxCapacity("");
    setStatus("Draft");
  };

  const getDestinationName = (destinationId) => {
    const destination = destinations.find(
      (item) => item.id === destinationId
    );

    return destination ? destination.name : "-";
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Tours
        </h1>

        <p className="text-gray-600 mt-2">
          Create and manage tour packages.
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

      {/* Create / Update Tour */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">
          {editingTourId ? "Update Tour" : "Create Tour"}
        </h2>

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tour Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter tour title"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Description */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter tour description"
              rows="4"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Destination */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Destination
            </label>

            <select
              value={destinationId}
              onChange={(e) => setDestinationId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">
                Select Destination
              </option>

              {destinations.map((destination) => (
                <option
                  key={destination.id}
                  value={destination.id}
                >
                  {destination.name}
                </option>
              ))}
            </select>
          </div>

          {/* Price */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Price
            </label>

            <input
              type="number"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Enter price"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Duration */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Duration (Days)
            </label>

            <input
              type="number"
              min="1"
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
              placeholder="Enter duration"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Capacity */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Maximum Capacity
            </label>

            <input
              type="number"
              min="1"
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(e.target.value)}
              placeholder="Enter maximum capacity"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Status */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Draft">Draft</option>
              <option value="Published">Published</option>
            </select>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting
                ? editingTourId
                  ? "Updating..."
                  : "Creating..."
                : editingTourId
                ? "Update Tour"
                : "Create Tour"}
            </button>

            {editingTourId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-500 text-white px-5 py-2.5 rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Tour List */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Tour List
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
                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    ID
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Title
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Destination
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Price
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Duration
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Capacity
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Available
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
                {tours.map((tour) => (
                  <tr
                    key={tour.id}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="py-4 px-6">
                      {tour.id}
                    </td>

                    <td className="py-4 px-6 font-medium text-gray-800">
                      {tour.title}
                    </td>

                    <td className="py-4 px-6">
                      {getDestinationName(
                        tour.destination_id
                      )}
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
                      <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm">
                        {tour.status}
                      </span>
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(tour)}
                          className="bg-yellow-500 text-white px-3 py-1.5 rounded-lg hover:bg-yellow-600"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            handleDelete(tour.id)
                          }
                          className="bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700"
                        >
                          Delete
                        </button>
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

export default AgencyTours;