import { useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  RefreshCw,
  Search,
  Plus,
  Pencil,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";

const PAGE_SIZE = 10;

const initialForm = {
  title: "",
  description: "",
  customer_id: "",
  value: "",
  stage: "Lead",
  expected_close_date: "",
};

const stages = [
  "Lead",
  "Qualified",
  "Proposal",
  "Negotiation",
  "Won",
  "Lost",
];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN");
}

function toDateTimeLocal(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
}

export default function Deals() {
  const [deals, setDeals] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDeal, setEditingDeal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const loadDeals = async (requestedPage = page) => {
    setLoading(true);

    try {
      const response = await api.get("/deals/", {
        params: {
          page: requestedPage,
          page_size: PAGE_SIZE,
        },
      });

      const result = response.data;
      const list = Array.isArray(result)
        ? result
        : result.items ?? result.deals ?? [];

      setDeals(list);
      setPage(result.page ?? requestedPage);
      setTotal(result.total ?? list.length);
      setTotalPages(
        result.total_pages ??
          Math.ceil((result.total ?? list.length) / PAGE_SIZE)
      );
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to load deals."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeals(1);
  }, []);

  const filteredDeals = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return deals;

    return deals.filter((deal) =>
      [
        deal.title,
        deal.description,
        deal.stage,
        deal.customer_id,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [deals, search]);

  const totalValue = deals.reduce(
    (sum, deal) => sum + (Number(deal.value) || 0),
    0
  );

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const openCreateForm = () => {
    setEditingDeal(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditForm = (deal) => {
    setEditingDeal(deal);

    setForm({
      title: deal.title || "",
      description: deal.description || "",
      customer_id: String(deal.customer_id ?? ""),
      value: String(deal.value ?? ""),
      stage: deal.stage || "Lead",
      expected_close_date: toDateTimeLocal(
        deal.expected_close_date
      ),
    });

    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingDeal(null);
    setForm(initialForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      customer_id: Number(form.customer_id),
      value: Number(form.value),
      stage: form.stage,
      expected_close_date: form.expected_close_date
        ? new Date(form.expected_close_date).toISOString()
        : null,
    };

    try {
      if (editingDeal) {
        await api.put(`/deals/${editingDeal.id}`, payload);
        toast.success("Deal updated successfully.");
      } else {
        await api.post("/deals/", payload);
        toast.success("Deal created successfully.");
      }

      closeForm();
      await loadDeals(page);
    } catch (error) {
      const detail = error.response?.data?.detail;
      const message = Array.isArray(detail)
        ? detail.map((item) => item.msg).join(", ")
        : detail ||
          (editingDeal
            ? "Unable to update deal."
            : "Unable to create deal.");

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const goToPage = (nextPage) => {
    if (
      nextPage < 1 ||
      nextPage > totalPages ||
      loading
    ) {
      return;
    }

    loadDeals(nextPage);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-700">
            <BriefcaseBusiness size={20} />
            <span className="text-sm font-semibold uppercase tracking-wide">
              Sales management
            </span>
          </div>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Deals
          </h1>

          <p className="mt-2 text-slate-500">
            Track sales opportunities and deal values.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => loadDeals(page)}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() =>
              showForm ? closeForm() : openCreateForm()
            }
            className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
          >
            {showForm ? <X size={17} /> : <Plus size={17} />}
            {showForm ? "Close" : "Add Deal"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total deals</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {loading ? "—" : total}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">
            Deal value on this page
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {loading ? "—" : formatCurrency(totalValue)}
          </p>
        </div>
      </div>

      {showForm && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            {editingDeal ? "Edit deal" : "Create new deal"}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {editingDeal
              ? "Update the sales opportunity details."
              : "Enter the details for this sales opportunity."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="deal-title" className="mb-2 block text-sm font-medium text-slate-700">
                  Deal title *
                </label>
                <input
                  id="deal-title"
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  minLength={2}
                  maxLength={150}
                  required
                  placeholder="e.g. CRM Software Deal"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                />
              </div>

              <div>
                <label htmlFor="deal-customer" className="mb-2 block text-sm font-medium text-slate-700">
                  Customer ID *
                </label>
                <input
                  id="deal-customer"
                  name="customer_id"
                  type="number"
                  min="1"
                  step="1"
                  value={form.customer_id}
                  onChange={updateField}
                  required
                  placeholder="Enter existing customer ID"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                />
              </div>

              <div>
                <label htmlFor="deal-value" className="mb-2 block text-sm font-medium text-slate-700">
                  Deal value (₹) *
                </label>
                <input
                  id="deal-value"
                  name="value"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.value}
                  onChange={updateField}
                  required
                  placeholder="50000"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                />
              </div>

              <div>
                <label htmlFor="deal-stage" className="mb-2 block text-sm font-medium text-slate-700">
                  Stage *
                </label>
                <select
                  id="deal-stage"
                  name="stage"
                  value={form.stage}
                  onChange={updateField}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                >
                  {stages.map((stage) => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="deal-close-date" className="mb-2 block text-sm font-medium text-slate-700">
                  Expected close date
                </label>
                <input
                  id="deal-close-date"
                  name="expected_close_date"
                  type="datetime-local"
                  value={form.expected_close_date}
                  onChange={updateField}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label htmlFor="deal-description" className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  id="deal-description"
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  rows={3}
                  placeholder="Describe this sales opportunity..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                />
              </div>
            </div>

            <p className="text-sm text-slate-500">
              Customer ID must belong to an existing customer you are authorized to use.
            </p>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-800 disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingDeal
                    ? "Update Deal"
                    : "Save Deal"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search deals on this page..."
            className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
          />
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-semibold">Deal</th>
                <th className="px-4 py-3 font-semibold">Customer ID</th>
                <th className="px-4 py-3 font-semibold">Value</th>
                <th className="px-4 py-3 font-semibold">Stage</th>
                <th className="px-4 py-3 font-semibold">Expected close</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Loading deals...
                  </td>
                </tr>
              ) : filteredDeals.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    {deals.length === 0
                      ? "No deals found."
                      : "No deals match your search."}
                  </td>
                </tr>
              ) : (
                filteredDeals.map((deal) => (
                  <tr key={deal.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-900">
                        {deal.title || "Untitled deal"}
                      </p>
                      <p className="mt-1 max-w-xs truncate text-slate-500">
                        {deal.description || "—"}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-slate-700">
                      {deal.customer_id ?? "—"}
                    </td>

                    <td className="px-4 py-4 font-semibold text-slate-900">
                      {formatCurrency(deal.value)}
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
                        {deal.stage || "—"}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {formatDate(deal.expected_close_date)}
                    </td>

                    <td className="px-4 py-4">
                      <button
                        onClick={() => openEditForm(deal)}
                        className="inline-flex items-center gap-2 rounded-lg border border-cyan-200 px-3 py-2 text-sm font-semibold text-cyan-800 hover:bg-cyan-50"
                      >
                        <Pencil size={15} />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-500">
            Showing {filteredDeals.length} deals on this page · Total deals: {total}
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => goToPage(page - 1)}
              disabled={page <= 1 || loading}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="px-2 text-sm text-slate-600">
              Page {page} of {Math.max(totalPages, 1)}
            </span>

            <button
              onClick={() => goToPage(page + 1)}
              disabled={page >= totalPages || loading}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
