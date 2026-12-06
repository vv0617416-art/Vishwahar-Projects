import { useEffect, useState } from "react";
import api from "../../api/axios";

const emptyForm = {
  name: "",
  sku: "",
  description: "",
  unit: "",
  standard_cost: "",
  is_active: true,
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  // =========================
  // GET ALL PRODUCTS
  // =========================
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products");

      setProducts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // =========================
  // FORM CHANGE
  // =========================
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // =========================
  // CREATE / UPDATE
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: form.name,
        sku: form.sku,
        description: form.description,
        unit: form.unit,
        standard_cost: Number(form.standard_cost),
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, {
          ...payload,
          is_active: form.is_active,
        });
      } else {
        await api.post("/products", payload);
      }

      resetForm();
      await fetchProducts();
    } catch (err) {
      const detail = err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail.map((item) => item.msg).join(", ")
        );
      } else {
        setError(
          detail ||
            "Unable to save product."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // EDIT PRODUCT
  // =========================
  const handleEdit = async (id) => {
    try {
      setError("");

      const response = await api.get(`/products/${id}`);
      const product = response.data;

      setForm({
        name: product.name || "",
        sku: product.sku || "",
        description: product.description || "",
        unit: product.unit || "",
        standard_cost: product.standard_cost ?? "",
        is_active: product.is_active ?? true,
      });

      setEditingId(id);
      setShowForm(true);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load product details."
      );
    }
  };

  // =========================
  // DELETE / DEACTIVATE
  // =========================
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this product?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await api.delete(`/products/${id}`);

      await fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to deactivate product."
      );
    }
  };

  // =========================
  // RESET FORM
  // =========================
  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  // =========================
  // SEARCH
  // =========================
  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase();

    return (
      product.name?.toLowerCase().includes(searchText) ||
      product.sku?.toLowerCase().includes(searchText) ||
      product.description?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="space-y-6">

      {/* ================= HEADER ================= */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            Manufacturing
          </p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Products
          </h1>

          <p className="mt-2 text-gray-500">
            Manage manufactured products and their standard costs.
          </p>
        </div>

        <button
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setShowForm(true);
            }
          }}
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          {showForm ? "Close Form" : "+ Add Product"}
        </button>
      </div>

      {/* ================= ERROR ================= */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ================= FORM ================= */}
      {showForm && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              {editingId
                ? "Update Product"
                : "Create Product"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter the product information below.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* NAME */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Product Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. XYZ Steel Bolt"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* SKU */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  SKU
                </label>

                <input
                  type="text"
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  placeholder="e.g. XYZ-BOLT-001"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* UNIT */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Unit
                </label>

                <input
                  type="text"
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                  placeholder="e.g. pcs"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* STANDARD COST */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Standard Cost
                </label>

                <input
                  type="number"
                  name="standard_cost"
                  value={form.standard_cost}
                  onChange={handleChange}
                  placeholder="e.g. 80"
                  min="0"
                  step="0.01"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

            </div>

            {/* DESCRIPTION */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter product description"
                rows="4"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* ACTIVE STATUS - ONLY UPDATE */}
            {editingId && (
              <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={form.is_active}
                  onChange={handleChange}
                  className="h-4 w-4 rounded"
                />

                Active Product
              </label>
            )}

            {/* BUTTONS */}
            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Product"
                  : "Create Product"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* ================= PRODUCT LIST ================= */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

        {/* LIST HEADER */}
        <div className="flex flex-col gap-4 border-b border-gray-100 px-6 py-5 md:flex-row md:items-center md:justify-between">

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Product List
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredProducts.length} product(s)
            </p>
          </div>

          <div className="flex gap-3">

            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <button
              onClick={fetchProducts}
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Refresh
            </button>

          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center">

            <div className="text-4xl">
              📦
            </div>

            <p className="mt-4 font-semibold text-gray-700">
              No products found
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Create a product to see it here.
            </p>

          </div>
        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">

                <tr>
                  <th className="px-6 py-4">
                    Product
                  </th>

                  <th className="px-6 py-4">
                    SKU
                  </th>

                  <th className="px-6 py-4">
                    Unit
                  </th>

                  <th className="px-6 py-4">
                    Standard Cost
                  </th>

                  <th className="px-6 py-4">
                    Status
                  </th>

                  <th className="px-6 py-4 text-right">
                    Actions
                  </th>
                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredProducts.map((product) => (

                  <tr
                    key={product.id}
                    className="transition hover:bg-gray-50"
                  >

                    {/* PRODUCT */}
                    <td className="px-6 py-4">

                      <div className="font-semibold text-gray-900">
                        {product.name}
                      </div>

                      <div className="mt-1 text-xs text-gray-500">
                        ID: {product.id}
                      </div>

                      {product.description && (
                        <div className="mt-1 max-w-xs truncate text-xs text-gray-400">
                          {product.description}
                        </div>
                      )}

                    </td>

                    {/* SKU */}
                    <td className="px-6 py-4">

                      <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700">
                        {product.sku}
                      </span>

                    </td>

                    {/* UNIT */}
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {product.unit || "—"}
                    </td>

                    {/* COST */}
                    <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                      ₹{Number(product.standard_cost || 0).toLocaleString("en-IN")}
                    </td>

                    {/* STATUS */}
                    <td className="px-6 py-4">

                      {product.is_active ? (
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                          Active
                        </span>
                      ) : (
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                          Inactive
                        </span>
                      )}

                    </td>

                    {/* ACTIONS */}
                    <td className="px-6 py-4">

                      <div className="flex justify-end gap-2">

                        <button
                          onClick={() =>
                            handleEdit(product.id)
                          }
                          className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-100"
                        >
                          Edit
                        </button>

                        {product.is_active && (
                          <button
                            onClick={() =>
                              handleDelete(product.id)
                            }
                            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
                          >
                            Deactivate
                          </button>
                        )}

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