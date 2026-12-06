
import { useEffect, useState } from "react";
import {
  Activity,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  Search,
  Phone,
  CalendarDays,
  MessageSquare,
} from "lucide-react";
import { toast } from "react-toastify";
import { getCustomers } from "../api/customers";
import {
  getActivities,
  createActivity,
  updateActivity,
  deleteActivity,
} from "../api/activities";

const emptyForm = {
  customer_id: "",
  activity_type: "call",
  subject: "",
  description: "",
};

export default function Activities() {
  const [customers, setCustomers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadCustomers = async () => {
    try {
      const data = await getCustomers();
      const list = Array.isArray(data) ? data : [];

      setCustomers(list);

      if (list.length > 0 && !selectedCustomer) {
        setSelectedCustomer(String(list[0].id));
      }

      return list;
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to load customers."
      );
      return [];
    }
  };

  const loadActivities = async (customerId = selectedCustomer) => {
    if (!customerId) {
      setActivities([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const data = await getActivities(Number(customerId));
      setActivities(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to load activities."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  useEffect(() => {
    if (selectedCustomer) {
      loadActivities(selectedCustomer);
    } else if (customers.length === 0) {
      setActivities([]);
      setLoading(false);
    }
  }, [selectedCustomer]);

  const openCreateForm = () => {
    setEditingActivity(null);
    setFormData({
      ...emptyForm,
      customer_id: selectedCustomer || (
        customers[0] ? String(customers[0].id) : ""
      ),
    });
    setShowForm(true);
  };

  const openEditForm = (activity) => {
    setEditingActivity(activity);
    setFormData({
      customer_id: String(activity.customer_id),
      activity_type: activity.activity_type || "call",
      subject: activity.subject || "",
      description: activity.description || "",
    });
    setShowForm(true);
  };

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.subject.trim() || formData.subject.trim().length < 2) {
      toast.error("Subject must contain at least 2 characters.");
      return;
    }

    if (!editingActivity && !formData.customer_id) {
      toast.error("Please select a customer.");
      return;
    }

    setSaving(true);

    const payload = {
      activity_type: formData.activity_type,
      subject: formData.subject.trim(),
      description: formData.description.trim() || null,
    };

    try {
      if (editingActivity) {
        await updateActivity(editingActivity.id, payload);
        toast.success("Activity updated successfully.");
      } else {
        await createActivity({
          ...payload,
          customer_id: Number(formData.customer_id),
        });
        toast.success("Activity created successfully.");
      }

      const targetCustomer = editingActivity
        ? selectedCustomer
        : formData.customer_id;

      setShowForm(false);
      setEditingActivity(null);
      setFormData(emptyForm);

      if (targetCustomer) {
        setSelectedCustomer(String(targetCustomer));
        await loadActivities(targetCustomer);
      }
    } catch (error) {
      const detail = error.response?.data?.detail;

      if (typeof detail === "string") {
        toast.error(detail);
      } else if (Array.isArray(detail)) {
        toast.error(
          detail.map((item) => item.msg).join(", ")
        );
      } else {
        toast.error(
          "Unable to save activity. Please check the required fields."
        );
      }

      console.error(
        "Activity save failed:",
        error.response?.data || error.message
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (activity) => {
    if (!window.confirm("Are you sure you want to delete this activity?")) {
      return;
    }

    try {
      await deleteActivity(activity.id);
      toast.success("Activity deleted successfully.");
      await loadActivities(selectedCustomer);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Failed to delete activity."
      );
    }
  };

  const filteredActivities = activities.filter((item) =>
    [
      item.activity_type,
      item.subject,
      item.description,
      String(item.customer_id),
    ].some((value) =>
      String(value || "").toLowerCase().includes(search.toLowerCase())
    )
  );

  const getActivityIcon = (type) => {
    if (type === "call") return Phone;
    if (type === "meeting") return CalendarDays;
    return MessageSquare;
  };

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              Customer Activities
            </h1>
            <p className="mt-2 text-slate-500">
              Track customer calls, meetings, and follow-ups.
            </p>
          </div>

          <button
            onClick={openCreateForm}
            disabled={customers.length === 0}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus size={19} />
            Add Activity
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-violet-100 p-3 text-violet-700">
                <Activity size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Loaded Activities</p>
                <p className="text-2xl font-bold text-slate-800">
                  {activities.length}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
                <MessageSquare size={22} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Selected Customer</p>
                <p className="text-lg font-bold text-slate-800">
                  {customers.find(
                    (item) => String(item.id) === selectedCustomer
                  )?.name || "None selected"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <select
                value={selectedCustomer}
                onChange={(event) => setSelectedCustomer(event.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="">Select customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={String(customer.id)}>
                    {customer.name}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search activities..."
                  className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-blue-500 sm:w-64"
                />
              </div>
            </div>

            <button
              onClick={() => loadActivities(selectedCustomer)}
              disabled={loading || !selectedCustomer}
              className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-3 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-sm text-slate-500">
                  <th className="px-5 py-4 font-medium">Activity</th>
                  <th className="px-5 py-4 font-medium">Subject</th>
                  <th className="px-5 py-4 font-medium">Customer ID</th>
                  <th className="px-5 py-4 font-medium">Description</th>
                  <th className="px-5 py-4 font-medium">Created At</th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      Loading activities...
                    </td>
                  </tr>
                ) : filteredActivities.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-5 py-12 text-center text-slate-500"
                    >
                      No activities found for this customer.
                    </td>
                  </tr>
                ) : (
                  filteredActivities.map((item) => {
                    const Icon = getActivityIcon(item.activity_type);

                    return (
                      <tr
                        key={item.id}
                        className="border-t border-slate-100 hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-blue-100 p-2 text-blue-700">
                              <Icon size={18} />
                            </div>
                            <div>
                              <p className="font-semibold capitalize text-slate-800">
                                {item.activity_type}
                              </p>
                              <p className="text-xs text-slate-500">
                                Activity #{item.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm font-medium text-slate-700">
                          {item.subject || "—"}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {item.customer_id}
                        </td>

                        <td className="max-w-sm px-5 py-4 text-sm text-slate-600">
                          {item.description || "—"}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                          {item.created_at
                            ? new Date(item.created_at).toLocaleString()
                            : "—"}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditForm(item)}
                              title="Edit activity"
                              className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                            >
                              <Pencil size={18} />
                            </button>

                            <button
                              onClick={() => handleDelete(item)}
                              title="Delete activity"
                              className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                {editingActivity ? "Edit Activity" : "Add Activity"}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                aria-label="Close form"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingActivity && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Customer *
                  </label>
                  <select
                    name="customer_id"
                    value={formData.customer_id}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  >
                    <option value="">Select customer</option>
                    {customers.map((customer) => (
                      <option key={customer.id} value={String(customer.id)}>
                        {customer.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Activity Type *
                </label>
                <select
                  name="activity_type"
                  value={formData.activity_type}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="call">Call</option>
                  <option value="meeting">Meeting</option>
                  <option value="email">Email</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Subject *
                </label>
                <input
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  minLength={2}
                  maxLength={150}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="Activity subject"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="Describe the customer interaction..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingActivity
                      ? "Update Activity"
                      : "Create Activity"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
