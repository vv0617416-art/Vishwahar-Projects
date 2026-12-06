import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import {
  getWorkshops,
  createWorkshop,
  updateWorkshop,
  deleteWorkshop,
} from "../services/workshop";


const emptyForm = {
  title: "",
  description: "",
  speaker: "",
  date: "",
  start_time: "",
  end_time: "",
  price: "",
  capacity: "",
};


const AdminWorkshops = () => {
  const [workshops, setWorkshops] = useState([]);
  const [form, setForm] = useState(emptyForm);

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);


  useEffect(() => {
    loadWorkshops();
  }, []);


  const loadWorkshops = async () => {
    try {
      setLoading(true);

      const data = await getWorkshops();

      setWorkshops(data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to load workshops"
      );
    } finally {
      setLoading(false);
    }
  };


  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const payload = {
        title: form.title,
        description: form.description,
        speaker: form.speaker,
        date: form.date,
        start_time: form.start_time,
        end_time: form.end_time,
        price: Number(form.price),
        capacity: Number(form.capacity),
      };

      if (editingId) {
        await updateWorkshop(
          editingId,
          payload
        );

        toast.success(
          "Workshop updated successfully"
        );
      } else {
        await createWorkshop(payload);

        toast.success(
          "Workshop created successfully"
        );
      }

      setForm(emptyForm);
      setEditingId(null);

      await loadWorkshops();

    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to save workshop"
      );
    } finally {
      setSaving(false);
    }
  };


  const handleEdit = (workshop) => {
    setEditingId(workshop.id);

    setForm({
      title: workshop.title || "",
      description: workshop.description || "",
      speaker: workshop.speaker || "",
      date: workshop.date || "",
      start_time:
        workshop.start_time?.slice(0, 5) || "",
      end_time:
        workshop.end_time?.slice(0, 5) || "",
      price: workshop.price ?? "",
      capacity: workshop.capacity ?? "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };


  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this workshop?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteWorkshop(id);

      toast.success(
        "Workshop deleted successfully"
      );

      await loadWorkshops();

    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to delete workshop"
      );
    }
  };


  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };


  const getStatusClass = (status) => {
    switch (status) {
      case "upcoming":
        return "bg-green-100 text-green-700";

      case "ongoing":
        return "bg-blue-100 text-blue-700";

      case "completed":
        return "bg-gray-100 text-gray-600";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-600";
    }
  };


  return (
    <div className="min-h-screen bg-gray-100">

      {/* Page Header */}

      <div className="bg-white border-b border-gray-200">

        <div className="w-full px-8 py-7">

          <h1 className="text-3xl font-bold text-gray-900">
            Manage Workshops
          </h1>

          <p className="text-gray-500 mt-1">
            Create, update and manage your event
            workshops.
          </p>

        </div>

      </div>


      <main className="w-full px-8 py-7">

        {/* Create / Update Workshop */}

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm">

          <div className="px-6 py-5 border-b border-gray-200">

            <h2 className="text-xl font-semibold text-gray-900">
              {editingId
                ? "Update Workshop"
                : "Create Workshop"}
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              {editingId
                ? "Update the workshop details below."
                : "Add a new workshop to your event system."}
            </p>

          </div>


          <form
            onSubmit={handleSubmit}
            className="p-6"
          >

            {/* Title + Speaker */}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Workshop Title
                </label>

                <input
                  type="text"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter workshop title"
                  required
                  className="w-full h-11 px-3 border border-gray-300 rounded-md text-sm bg-white"
                />

              </div>


              <div>

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Speaker
                </label>

                <input
                  type="text"
                  name="speaker"
                  value={form.speaker}
                  onChange={handleChange}
                  placeholder="Enter speaker name"
                  required
                  className="w-full h-11 px-3 border border-gray-300 rounded-md text-sm bg-white"
                />

              </div>

            </div>


            {/* Description */}

            <div className="mt-5">

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter workshop description"
                rows={4}
                required
                className="w-full px-3 py-3 border border-gray-300 rounded-md text-sm bg-white resize-none"
              />

            </div>


            {/* Date + Time */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>

                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                  className="w-full h-11 px-3 border border-gray-300 rounded-md text-sm bg-white"
                />

              </div>


              <div>

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Time
                </label>

                <input
                  type="time"
                  name="start_time"
                  value={form.start_time}
                  onChange={handleChange}
                  required
                  className="w-full h-11 px-3 border border-gray-300 rounded-md text-sm bg-white"
                />

              </div>


              <div>

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Time
                </label>

                <input
                  type="time"
                  name="end_time"
                  value={form.end_time}
                  onChange={handleChange}
                  required
                  className="w-full h-11 px-3 border border-gray-300 rounded-md text-sm bg-white"
                />

              </div>

            </div>


            {/* Price + Capacity */}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price
                </label>

                <div className="relative">

                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
                    ₹
                  </span>

                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="0"
                    min="0"
                    required
                    className="w-full h-11 pl-8 pr-3 border border-gray-300 rounded-md text-sm bg-white"
                  />

                </div>

              </div>


              <div>

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Capacity
                </label>

                <input
                  type="number"
                  name="capacity"
                  value={form.capacity}
                  onChange={handleChange}
                  placeholder="Number of seats"
                  min="1"
                  required
                  className="w-full h-11 px-3 border border-gray-300 rounded-md text-sm bg-white"
                />

              </div>

            </div>


            {/* Buttons */}

            <div className="flex items-center gap-3 mt-6">

              <button
                type="submit"
                disabled={saving}
                className="h-11 px-5 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition disabled:bg-blue-300"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Workshop"
                  : "Create Workshop"}
              </button>


              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="h-11 px-5 rounded-md bg-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </div>


        {/* All Workshops */}

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm mt-6 overflow-hidden">

          <div className="px-6 py-5 border-b border-gray-200">

            <h2 className="text-xl font-semibold text-gray-900">
              All Workshops
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              Manage your existing workshops.
            </p>

          </div>


          {loading ? (

            <div className="p-12 text-center">

              <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto" />

              <p className="text-sm text-gray-500 mt-4">
                Loading workshops...
              </p>

            </div>

          ) : workshops.length === 0 ? (

            <div className="p-12 text-center">

              <h3 className="text-lg font-semibold text-gray-800">
                No workshops found
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                Create your first workshop above.
              </p>

            </div>

          ) : (

            <div className="divide-y divide-gray-200">

              {workshops.map((workshop) => {

                const percentage =
                  workshop.capacity > 0
                    ? Math.min(
                        100,
                        (workshop.available_seats /
                          workshop.capacity) *
                          100
                      )
                    : 0;


                return (
                  <div
                    key={workshop.id}
                    className="px-6 py-5"
                  >

                    <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-5">

                      {/* Workshop Info */}

                      <div className="flex gap-4 min-w-0">

                        <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-semibold shrink-0">
                          {workshop.id}
                        </div>


                        <div className="min-w-0">

                          <div className="flex flex-wrap items-center gap-2">

                            <h3 className="text-lg font-semibold text-gray-900">
                              {workshop.title}
                            </h3>

                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${getStatusClass(
                                workshop.status
                              )}`}
                            >
                              {workshop.status}
                            </span>

                          </div>


                          <p className="text-sm text-gray-500 mt-1">
                            Speaker: {workshop.speaker}
                          </p>


                          <div className="flex flex-wrap gap-x-7 gap-y-2 mt-3 text-sm text-gray-600">

                            <span>
                              Date: {workshop.date}
                            </span>

                            <span>
                              Time:{" "}
                              {workshop.start_time} -{" "}
                              {workshop.end_time}
                            </span>

                            <span>
                              Seats:{" "}
                              {workshop.available_seats}/
                              {workshop.capacity}
                            </span>

                            <span className="font-semibold text-gray-900">
                              ₹{workshop.price}
                            </span>

                          </div>

                        </div>

                      </div>


                      {/* Actions */}

                      <div className="flex items-center gap-2 shrink-0">

                        <button
                          onClick={() =>
                            handleEdit(workshop)
                          }
                          className="px-4 py-2 rounded-md border border-blue-200 text-blue-600 text-sm font-semibold hover:bg-blue-50 transition"
                        >
                          Edit
                        </button>


                        <button
                          onClick={() =>
                            handleDelete(
                              workshop.id
                            )
                          }
                          className="px-4 py-2 rounded-md border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition"
                        >
                          Delete
                        </button>

                      </div>

                    </div>


                    {/* Seat Availability */}

                    <div className="mt-5">

                      <div className="flex items-center justify-between mb-2">

                        <span className="text-xs text-gray-500">
                          Available Seats
                        </span>

                        <span className="text-xs font-medium text-gray-600">
                          {workshop.available_seats}{" "}
                          of{" "}
                          {workshop.capacity}
                        </span>

                      </div>


                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">

                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{
                            width: `${percentage}%`,
                          }}
                        />

                      </div>

                    </div>

                  </div>
                );
              })}

            </div>

          )}

        </div>

      </main>

    </div>
  );
};


export default AdminWorkshops;