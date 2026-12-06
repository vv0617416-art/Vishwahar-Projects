import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import { toast } from "react-toastify";
import {
  Plus,
  RefreshCw,
  Search,
  Pencil,
  X,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
} from "lucide-react";

const initialForm = {
  title: "",
  description: "",
  activity_type: "Call",
  status: "Pending",
  customer_id: "",
  deal_id: "",
  scheduled_at: "",
};

const activityTypes = ["Call", "Meeting", "Email", "Follow-up"];
const statuses = ["Pending", "Completed", "Cancelled"];

function toLocalDateTime(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16);
}

export default function Activities() {
  const [activities, setActivities] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [customerFilter, setCustomerFilter] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const loadActivities = useCallback(
    async (targetPage = 1) => {
      setLoading(true);

      try {
        const params = {
          page: targetPage,
          page_size: 100,
        };

        if (typeFilter) {
          params.activity_type = typeFilter;
        }

        if (statusFilter) {
          params.status = statusFilter;
        }

        if (customerFilter.trim()) {
          const customerId = Number(customerFilter);

          if (!Number.isInteger(customerId) || customerId <= 0) {
            toast.error("Enter a valid Customer ID");
            setActivities([]);
            setTotal(0);
            setTotalPages(1);
            setPage(1);
            return;
          }

          params.customer_id = customerId;
        }

        const response = await api.get("/activities/", { params });
        const data = response.data;

        const list = Array.isArray(data)
          ? data
          : data.items ?? data.activities ?? [];

        setActivities(list);
        setTotal(data.total ?? list.length);
        setTotalPages(data.total_pages ?? 1);
        setPage(data.page ?? targetPage);
      } catch (error) {
        toast.error(
          error.response?.data?.detail || "Failed to load activities"
        );
      } finally {
        setLoading(false);
      }
    },
    [typeFilter, statusFilter, customerFilter]
  );

  useEffect(() => {
    loadActivities(1);
  }, [loadActivities]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setModalOpen(true);
  };

  const openEdit = (activity) => {
    setEditingId(activity.id);

    setForm({
      title: activity.title || "",
      description: activity.description || "",
      activity_type: activity.activity_type || "Call",
      status: activity.status || "Pending",
      customer_id: String(activity.customer_id || ""),
      deal_id:
        activity.deal_id !== null && activity.deal_id !== undefined
          ? String(activity.deal_id)
          : "",
      scheduled_at: toLocalDateTime(activity.scheduled_at),
    });

    setModalOpen(true);
  };

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const saveActivity = async (event) => {
    event.preventDefault();

    if (!form.title.trim() || form.title.trim().length < 2) {
      toast.error("Title must contain at least 2 characters");
      return;
    }

    if (!form.customer_id || Number(form.customer_id) <= 0) {
      toast.error("Enter a valid Customer ID");
      return;
    }

    if (form.deal_id && Number(form.deal_id) <= 0) {
      toast.error("Deal ID must be a positive number");
      return;
    }

    if (!form.scheduled_at) {
      toast.error("Select the scheduled date and time");
      return;
    }

    const scheduledDate = new Date(form.scheduled_at);

    if (Number.isNaN(scheduledDate.getTime())) {
      toast.error("Invalid scheduled date and time");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      activity_type: form.activity_type,
      status: form.status,
      customer_id: Number(form.customer_id),
      deal_id: form.deal_id ? Number(form.deal_id) : null,
      scheduled_at: scheduledDate.toISOString(),
    };

    setSaving(true);

    try {
      if (editingId !== null) {
        await api.put(`/activities/${editingId}`, payload);
        toast.success("Activity updated successfully");
      } else {
        await api.post("/activities/", payload);
        toast.success("Activity created successfully");
      }

      setModalOpen(false);
      setEditingId(null);
      setForm({ ...initialForm });

      await loadActivities(1);
    } catch (error) {
      const detail = error.response?.data?.detail;

      toast.error(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail.map((item) => item.msg).join(", ")
            : "Unable to save activity. Check the customer/deal IDs."
      );
    } finally {
      setSaving(false);
    }
  };

  const clearFilters = () => {
    setTypeFilter("");
    setStatusFilter("");
    setCustomerFilter("");
    setSearch("");
  };

  const formatDate = (value) => {
    if (!value) return "â€”";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "â€”"
      : date.toLocaleString();
  };

  const filteredActivities = activities.filter((activity) => {
    const term = search.trim().toLowerCase();

    if (!term) return true;

    return (
      (activity.title || "").toLowerCase().includes(term) ||
      (activity.activity_type || "").toLowerCase().includes(term) ||
      (activity.status || "").toLowerCase().includes(term) ||
      String(activity.customer_id || "").includes(term)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-cyan-700">
            Customer Interactions
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Activities
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage customer calls, meetings, emails and follow-ups.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => loadActivities(page)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700"
          >
            <Plus size={17} />
            Add Activity
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">
            Activities on this page
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {filteredActivities.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">
            Total matching activities
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {total}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Current page</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {page} / {totalPages}
          </p>
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative max-w-xl">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search title, type, status or customer ID..."
            className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-cyan-500"
          >
            <option value="">All activity types</option>
            {activityTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-cyan-500"
          >
            <option value="">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="1"
            value={customerFilter}
            onChange={(event) => setCustomerFilter(event.target.value)}
            placeholder="Customer ID"
            className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-cyan-500"
          />

          <button
            onClick={clearFilters}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
          >
            Clear filters
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Activity</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">Customer ID</th>
                <th className="px-5 py-4">Deal ID</th>
                <th className="px-5 py-4">Scheduled at</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    Loading activities...
                  </td>
                </tr>
              ) : filteredActivities.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    No activities found.
                  </td>
                </tr>
              ) : (
                filteredActivities.map((activity) => (
                  <tr key={activity.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {activity.title}
                      </p>
                      <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                        {activity.description || "No description"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      {activity.activity_type}
                    </td>

                    <td className="px-5 py-4">
                      {activity.customer_id}
                    </td>

                    <td className="px-5 py-4">
                      {activity.deal_id ?? "â€”"}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2">
                        <CalendarDays
                          size={15}
                          className="text-slate-400"
                        />
                        {formatDate(activity.scheduled_at)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          activity.status === "Completed"
                            ? "bg-green-100 text-green-700"
                            : activity.status === "Cancelled"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {activity.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => openEdit(activity)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium hover:bg-slate-100"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Showing {filteredActivities.length} of {total} activities
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => loadActivities(page - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => loadActivities(page + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId !== null ? "Edit Activity" : "Add Activity"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the activity details below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 hover:bg-slate-100"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={saveActivity}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <label className="text-sm font-medium text-slate-700">
                Title *
                <input
                  required
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  minLength={2}
                  maxLength={150}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-cyan-500"
                />
              </label>

              <label className="text-sm font-medium text-slate-700">
                Activity type *
                <select
                  name="activity_type"
                  value={form.activity_type}
                  onChange={updateField}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                >
                  {activityTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-medium text-slate-700">
                Status
                <select
                  name="status"
                  value={form.status}
                  onChange={updateField}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-sm font-medium text-slate-700">
                Customer ID *
                <input
                  required
                  type="number"
                  min="1"
                  name="customer_id"
                  value={form.customer_id}
                  onChange={updateField}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </label>

              <label className="text-sm font-medium text-slate-700">
                Deal ID (optional)
                <input
                  type="number"
                  min="1"
                  name="deal_id"
                  value={form.deal_id}
                  onChange={updateField}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </label>

              <label className="text-sm font-medium text-slate-700">
                Scheduled date and time *
                <input
                  required
                  type="datetime-local"
                  name="scheduled_at"
                  value={form.scheduled_at}
                  onChange={updateField}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </label>

              <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  rows={3}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                />
              </label>

              <div className="flex justify-end gap-3 pt-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-cyan-600 px-5 py-2 text-sm font-semibold text-white hover:bg-cyan-700 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Save Changes"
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
