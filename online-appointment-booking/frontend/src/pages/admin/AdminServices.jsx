import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../services/api";

function AdminServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    duration_minutes: "",
  });

  const [editingId, setEditingId] = useState(null);

  // Availability Slot
  const [slotData, setSlotData] = useState({
    service_id: "",
    date: "",
    start_time: "",
    end_time: "",
  });

  const [slotLoading, setSlotLoading] = useState(false);

  const fetchServices = async () => {
    try {
      const response = await api.get("/services?limit=100");

      setServices(response.data.items);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to load services"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // -----------------------------
  // SERVICE FUNCTIONS
  // -----------------------------

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      duration_minutes: "",
    });

    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = {
        name: formData.name,
        description: formData.description,
        price: Number(formData.price),
        duration_minutes: Number(formData.duration_minutes),
      };

      if (editingId) {
        await api.put(`/services/${editingId}`, data);

        toast.success("Service updated successfully");
      } else {
        await api.post("/services", data);

        toast.success("Service created successfully");
      }

      resetForm();
      fetchServices();
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Operation failed"
      );
    }
  };

  const handleEdit = (service) => {
    setEditingId(service.id);

    setFormData({
      name: service.name,
      description: service.description || "",
      price: service.price,
      duration_minutes: service.duration_minutes,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/services/${id}`);

      toast.success("Service deleted successfully");

      fetchServices();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to delete service"
      );
    }
  };

  // -----------------------------
  // AVAILABILITY SLOT FUNCTIONS
  // -----------------------------

  const handleSlotChange = (e) => {
    setSlotData({
      ...slotData,
      [e.target.name]: e.target.value,
    });
  };

  const resetSlotForm = () => {
    setSlotData({
      service_id: "",
      date: "",
      start_time: "",
      end_time: "",
    });
  };

  const handleCreateSlot = async (e) => {
    e.preventDefault();

    try {
      setSlotLoading(true);

      await api.post("/availability/slots", {
        service_id: Number(slotData.service_id),
        date: slotData.date,
        start_time: slotData.start_time,
        end_time: slotData.end_time,
      });

      toast.success(
        "Availability slot created successfully!"
      );

      resetSlotForm();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to create availability slot"
      );
    } finally {
      setSlotLoading(false);
    }
  };

  // -----------------------------
  // LOADING
  // -----------------------------

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">
          Loading services...
        </p>
      </div>
    );
  }

  // -----------------------------
  // UI
  // -----------------------------

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-7xl mx-auto">

        {/* PAGE HEADER */}

        <h1 className="text-3xl font-bold text-slate-800 mb-2">
          Service Management
        </h1>

        <p className="text-slate-500 mb-8">
          Create, update and delete services
        </p>

        {/* SERVICE FORM */}

        <div className="bg-white rounded-xl shadow p-6 mb-8">

          <h2 className="text-xl font-semibold text-slate-800 mb-5">
            {editingId
              ? "Update Service"
              : "Create Service"}
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >

            {/* Service Name */}

            <div>
              <label className="block text-sm font-medium mb-2">
                Service Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter service name"
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Price */}

            <div>
              <label className="block text-sm font-medium mb-2">
                Price
              </label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Enter price"
                min="0"
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Duration */}

            <div>
              <label className="block text-sm font-medium mb-2">
                Duration (minutes)
              </label>

              <input
                type="number"
                name="duration_minutes"
                value={formData.duration_minutes}
                onChange={handleChange}
                placeholder="Example: 30"
                min="1"
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Description */}

            <div>
              <label className="block text-sm font-medium mb-2">
                Description
              </label>

              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter description"
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Buttons */}

            <div className="md:col-span-2 flex gap-3">

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg"
              >
                {editingId
                  ? "Update Service"
                  : "Create Service"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-slate-500 hover:bg-slate-600 text-white font-semibold px-6 py-3 rounded-lg"
                >
                  Cancel
                </button>
              )}

            </div>

          </form>
        </div>

        {/* AVAILABILITY SLOT FORM */}

        <div className="bg-white rounded-xl shadow p-6 mb-8">

          <h2 className="text-xl font-semibold text-slate-800 mb-2">
            Create Availability Slot
          </h2>

          <p className="text-slate-500 mb-5">
            Add available appointment time for a service
          </p>

          <form
            onSubmit={handleCreateSlot}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >

            {/* Service */}

            <div>
              <label className="block text-sm font-medium mb-2">
                Service
              </label>

              <select
                name="service_id"
                value={slotData.service_id}
                onChange={handleSlotChange}
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">
                  Select Service
                </option>

                {services.map((service) => (
                  <option
                    key={service.id}
                    value={service.id}
                  >
                    {service.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}

            <div>
              <label className="block text-sm font-medium mb-2">
                Date
              </label>

              <input
                type="date"
                name="date"
                value={slotData.date}
                onChange={handleSlotChange}
                min={new Date().toISOString().split("T")[0]}
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Start Time */}

            <div>
              <label className="block text-sm font-medium mb-2">
                Start Time
              </label>

              <input
                type="time"
                name="start_time"
                value={slotData.start_time}
                onChange={handleSlotChange}
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* End Time */}

            <div>
              <label className="block text-sm font-medium mb-2">
                End Time
              </label>

              <input
                type="time"
                name="end_time"
                value={slotData.end_time}
                onChange={handleSlotChange}
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Create Button */}

            <div className="md:col-span-2">

              <button
                type="submit"
                disabled={slotLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg disabled:opacity-50"
              >
                {slotLoading
                  ? "Creating..."
                  : "Create Slot"}
              </button>

            </div>

          </form>
        </div>

        {/* SERVICES LIST */}

        <div className="bg-white rounded-xl shadow overflow-hidden">

          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold text-slate-800">
              Services
            </h2>
          </div>

          {services.length === 0 ? (
            <div className="p-6 text-center text-slate-500">
              No services found.
            </div>
          ) : (
            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="bg-slate-50">

                  <tr>

                    <th className="text-left px-6 py-4">
                      ID
                    </th>

                    <th className="text-left px-6 py-4">
                      Name
                    </th>

                    <th className="text-left px-6 py-4">
                      Description
                    </th>

                    <th className="text-left px-6 py-4">
                      Price
                    </th>

                    <th className="text-left px-6 py-4">
                      Duration
                    </th>

                    <th className="text-left px-6 py-4">
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {services.map((service) => (
                    <tr
                      key={service.id}
                      className="border-t hover:bg-slate-50"
                    >

                      <td className="px-6 py-4">
                        {service.id}
                      </td>

                      <td className="px-6 py-4 font-medium">
                        {service.name}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {service.description || "-"}
                      </td>

                      <td className="px-6 py-4">
                        ₹{Number(service.price).toFixed(2)}
                      </td>

                      <td className="px-6 py-4">
                        {service.duration_minutes} min
                      </td>

                      <td className="px-6 py-4">

                        <div className="flex gap-2">

                          <button
                            onClick={() =>
                              handleEdit(service)
                            }
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(service.id)
                            }
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm"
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
    </div>
  );
}

export default AdminServices;