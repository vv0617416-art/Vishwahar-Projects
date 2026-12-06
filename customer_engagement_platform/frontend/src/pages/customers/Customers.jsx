import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Users,
  UserPlus,
  X,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  industry: "",
  status: "Active",
};

const PAGE_SIZE = 10;

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const loadCustomers = async (requestedPage = page, searchTerm = search) => {
    setLoading(true);

    try {
      const response = await api.get("/customers/", {
        params: {
          page: requestedPage,
          page_size: PAGE_SIZE,
          search: searchTerm.trim() || undefined,
        },
      });

      const result = response.data;
      const list = Array.isArray(result)
        ? result
        : result.items ?? result.customers ?? [];

      setCustomers(list);
      setPage(result.page ?? requestedPage);
      setTotal(result.total ?? list.length);
      setTotalPages(
        result.total_pages ??
          Math.ceil((result.total ?? list.length) / PAGE_SIZE)
      );
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to load customers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers(1, "");
  }, []);

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return customers;

    return customers.filter((customer) =>
      [
        customer.name,
        customer.email,
        customer.company,
        customer.industry,
        customer.status,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [customers, search]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const openCreateForm = () => {
    setEditingCustomer(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditForm = (customer) => {
    setEditingCustomer(customer);
    setForm({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      company: customer.company || "",
      industry: customer.industry || "",
      status: customer.status || "Active",
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingCustomer(null);
    setForm(initialForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || null,
      company: form.company.trim() || null,
      industry: form.industry.trim() || null,
      status: form.status,
    };

    try {
      if (editingCustomer) {
        await api.put(`/customers/${editingCustomer.id}`, payload);
        toast.success("Customer updated successfully.");
      } else {
        await api.post("/customers/", payload);
        toast.success("Customer created successfully.");
      }

      closeForm();
      await loadCustomers(page, search);
    } catch (error) {
      const detail = error.response?.data?.detail;
      const message = Array.isArray(detail)
        ? detail.map((item) => item.msg).join(", ")
        : detail ||
          (editingCustomer
            ? "Unable to update customer."
            : "Unable to create customer.");

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (customer) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.name}?`
    );

    if (!confirmed) return;

    setDeletingId(customer.id);

    try {
      await api.delete(`/customers/${customer.id}`);
      toast.success("Customer deleted successfully.");

      const nextPage =
        customers.length === 1 && page > 1 ? page - 1 : page;

      await loadCustomers(nextPage, search);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to delete customer."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
    loadCustomers(1, value);
  };

  const goToPage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || loading) return;
    loadCustomers(nextPage, search);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-700">
            <Users size={20} />
            <span className="text-sm font-semibold uppercase tracking-wide">
              Customer management
            </span>
          </div>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Customers
          </h1>

          <p className="mt-2 text-slate-500">
            Manage and organize your customer records.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => loadCustomers(page, search)}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() => (showForm ? closeForm() : openCreateForm())}
            className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
          >
            {showForm ? <X size={17} /> : <UserPlus size={17} />}
            {showForm ? "Close" : "Add Customer"}
          </button>
        </div>
      </div>

      {showForm && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            {editingCustomer ? "Edit customer" : "Create new customer"}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {editingCustomer
              ? "Update the customer details below."
              : "Enter the customer's details below."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="customer-name" className="mb-2 block text-sm font-medium text-slate-700">
                  Full name *
                </label>
                <input
                  id="customer-name"
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  minLength={2}
                  maxLength={100}
                  required
                  placeholder="Enter full name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                />
              </div>

              <div>
                <label htmlFor="customer-email" className="mb-2 block text-sm font-medium text-slate-700">
                  Email address *
                </label>
                <input
                  id="customer-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={updateField}
                  required
                  placeholder="name@example.com"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                />
              </div>

              <div>
                <label htmlFor="customer-phone" className="mb-2 block text-sm font-medium text-slate-700">
                  Phone
                </label>
                <input
                  id="customer-phone"
                  name="phone"
                  value={form.phone}
                  onChange={updateField}
                  maxLength={20}
                  placeholder="Phone number"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                />
              </div>

              <div>
                <label htmlFor="customer-company" className="mb-2 block text-sm font-medium text-slate-700">
                  Company
                </label>
                <input
                  id="customer-company"
                  name="company"
                  value={form.company}
                  onChange={updateField}
                  maxLength={150}
                  placeholder="Company name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                />
              </div>

              <div>
                <label htmlFor="customer-industry" className="mb-2 block text-sm font-medium text-slate-700">
                  Industry
                </label>
                <input
                  id="customer-industry"
                  name="industry"
                  value={form.industry}
                  onChange={updateField}
                  maxLength={100}
                  placeholder="e.g. IT"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                />
              </div>

              <div>
                <label htmlFor="customer-status" className="mb-2 block text-sm font-medium text-slate-700">
                  Status
                </label>
                <select
                  id="customer-status"
                  name="status"
                  value={form.status}
                  onChange={updateField}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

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
                  : editingCustomer
                    ? "Update Customer"
                    : "Save Customer"}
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
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search name, email, company..."
            className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-100"
          />
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Company</th>
                <th className="px-4 py-3 font-semibold">Industry</th>
                <th className="px-4 py-3 font-semibold">Phone</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Loading customers...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No matching customers found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-900">
                        {customer.name}
                      </p>
                      <p className="mt-1 text-slate-500">{customer.email}</p>
                    </td>

                    <td className="px-4 py-4 text-slate-700">
                      {customer.company || "—"}
                    </td>

                    <td className="px-4 py-4 text-slate-700">
                      {customer.industry || "—"}
                    </td>

                    <td className="px-4 py-4 text-slate-700">
                      {customer.phone || "—"}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          customer.status === "Active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {customer.status || "—"}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditForm(customer)}
                          disabled={deletingId === customer.id}
                          className="inline-flex items-center gap-2 rounded-lg border border-cyan-200 px-3 py-2 text-sm font-semibold text-cyan-800 hover:bg-cyan-50 disabled:opacity-50"
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(customer)}
                          disabled={deletingId === customer.id}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={15} />
                          {deletingId === customer.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-500">
            Total customers: <span className="font-semibold text-slate-800">{total}</span>
            {" · "}Page {page} of {Math.max(totalPages, 1)}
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

            {Array.from({ length: totalPages }, (_, index) => index + 1)
              .filter(
                (pageNumber) =>
                  pageNumber === 1 ||
                  pageNumber === totalPages ||
                  Math.abs(pageNumber - page) <= 1
              )
              .reduce((items, pageNumber, index, pages) => {
                if (index > 0 && pageNumber - pages[index - 1] > 1) {
                  items.push("ellipsis-" + pageNumber);
                }
                items.push(pageNumber);
                return items;
              }, [])
              .map((item) =>
                typeof item === "string" ? (
                  <span key={item} className="px-1 text-slate-400">…</span>
                ) : (
                  <button
                    key={item}
                    onClick={() => goToPage(item)}
                    disabled={loading}
                    className={`min-w-9 rounded-lg px-3 py-2 text-sm font-semibold ${
                      page === item
                        ? "bg-cyan-700 text-white"
                        : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {item}
                  </button>
                )
              )}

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
