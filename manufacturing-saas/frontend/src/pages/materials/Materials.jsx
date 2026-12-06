import { useEffect, useState } from "react";
import api from "../../api/axios";

const emptyForm = {
  name: "",
  material_code: "",
  unit: "",
  minimum_stock: "",
  current_stock: "",
  cost_per_unit: "",
};

export default function Materials() {
  const [materials, setMaterials] = useState([]);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  const [receiveMaterial, setReceiveMaterial] = useState(null);
  const [receiveQuantity, setReceiveQuantity] = useState("");

  // =========================
  // GET ALL MATERIALS
  // =========================
  const fetchMaterials = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/materials");

      setMaterials(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load raw materials."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  // =========================
  // FORM CHANGE
  // =========================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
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

      const createPayload = {
        name: form.name,
        material_code: form.material_code,
        unit: form.unit,
        minimum_stock: Number(form.minimum_stock),
        current_stock: Number(form.current_stock),
        cost_per_unit: Number(form.cost_per_unit),
      };

      const updatePayload = {
        name: form.name,
        material_code: form.material_code,
        unit: form.unit,
        minimum_stock: Number(form.minimum_stock),
        cost_per_unit: Number(form.cost_per_unit),
        is_active: true,
      };

      if (editingId) {
        await api.put(
          `/materials/${editingId}`,
          updatePayload
        );
      } else {
        await api.post("/materials", createPayload);
      }

      resetForm();
      await fetchMaterials();
    } catch (err) {
      const detail = err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail.map((item) => item.msg).join(", ")
        );
      } else {
        setError(
          detail || "Unable to save material."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // EDIT MATERIAL
  // =========================
  const handleEdit = async (id) => {
    try {
      setError("");

      const response = await api.get(`/materials/${id}`);
      const material = response.data;

      setForm({
        name: material.name || "",
        material_code: material.material_code || "",
        unit: material.unit || "",
        minimum_stock: material.minimum_stock ?? "",
        current_stock: material.current_stock ?? "",
        cost_per_unit: material.cost_per_unit ?? "",
      });

      setEditingId(id);
      setShowForm(true);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load material details."
      );
    }
  };

  // =========================
  // DELETE MATERIAL
  // =========================
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this material?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await api.delete(`/materials/${id}`);

      await fetchMaterials();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete material."
      );
    }
  };

  // =========================
  // RECEIVE MATERIAL
  // =========================
  const handleReceive = async (e) => {
    e.preventDefault();

    if (!receiveMaterial) return;

    const quantity = Number(receiveQuantity);

    if (!quantity || quantity <= 0) {
      setError("Please enter a valid quantity.");
      return;
    }

    try {
      setError("");

      await api.post(
        `/materials/${receiveMaterial.id}/receive`,
        {
          quantity,
        }
      );

      setReceiveMaterial(null);
      setReceiveQuantity("");

      await fetchMaterials();
    } catch (err) {
      const detail = err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail.map((item) => item.msg).join(", ")
        );
      } else {
        setError(
          detail || "Unable to receive material."
        );
      }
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
  const filteredMaterials = materials.filter((material) => {
    const searchText = search.toLowerCase();

    return (
      material.name?.toLowerCase().includes(searchText) ||
      material.material_code
        ?.toLowerCase()
        .includes(searchText)
    );
  });

  // =========================
  // STOCK STATUS
  // =========================
  const getStockStatus = (material) => {
    if (material.current_stock <= 0) {
      return {
        text: "Out of Stock",
        className:
          "bg-red-100 text-red-700",
      };
    }

    if (
      material.current_stock <=
      material.minimum_stock
    ) {
      return {
        text: "Low Stock",
        className:
          "bg-amber-100 text-amber-700",
      };
    }

    return {
      text: "In Stock",
      className:
        "bg-green-100 text-green-700",
    };
  };

  return (
    <div className="space-y-6">

      {/* ================= HEADER ================= */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">

        <div>
          <p className="text-sm font-semibold text-blue-600">
            Manufacturing
          </p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Raw Materials
          </h1>

          <p className="mt-2 text-gray-500">
            Manage raw materials, stock levels and material costs.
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
          {showForm
            ? "Close Form"
            : "+ Add Material"}
        </button>

      </div>

      {/* ================= ERROR ================= */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ================= CREATE / UPDATE FORM ================= */}
      {showForm && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              {editingId
                ? "Update Material"
                : "Create Material"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter the raw material information below.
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
                  Material Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. XYZ Steel Rod"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* MATERIAL CODE */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Material Code
                </label>

                <input
                  type="text"
                  name="material_code"
                  value={form.material_code}
                  onChange={handleChange}
                  placeholder="e.g. STEEL-ROD-001"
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
                  placeholder="e.g. kg, pcs, meter"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* MINIMUM STOCK */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Minimum Stock
                </label>

                <input
                  type="number"
                  name="minimum_stock"
                  value={form.minimum_stock}
                  onChange={handleChange}
                  placeholder="e.g. 50"
                  min="0"
                  step="0.01"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* CURRENT STOCK */}
              {!editingId && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Current Stock
                  </label>

                  <input
                    type="number"
                    name="current_stock"
                    value={form.current_stock}
                    onChange={handleChange}
                    placeholder="e.g. 100"
                    min="0"
                    step="0.01"
                    required
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              )}

              {/* COST */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Cost Per Unit
                </label>

                <input
                  type="number"
                  name="cost_per_unit"
                  value={form.cost_per_unit}
                  onChange={handleChange}
                  placeholder="e.g. 80"
                  min="0"
                  step="0.01"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

            </div>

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
                  ? "Update Material"
                  : "Create Material"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* ================= MATERIAL LIST ================= */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

        <div className="flex flex-col gap-4 border-b border-gray-100 px-6 py-5 md:flex-row md:items-center md:justify-between">

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Material Inventory
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredMaterials.length} material(s)
            </p>
          </div>

          <div className="flex gap-3">

            <input
              type="text"
              placeholder="Search materials..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <button
              onClick={fetchMaterials}
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Refresh
            </button>

          </div>

        </div>

        {/* ================= TABLE ================= */}
        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading materials...
          </div>
        ) : filteredMaterials.length === 0 ? (
          <div className="p-12 text-center">

            <div className="text-4xl">
              📦
            </div>

            <p className="mt-4 font-semibold text-gray-700">
              No materials found
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Add a raw material to see it here.
            </p>

          </div>
        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">

                <tr>
                  <th className="px-6 py-4">
                    Material
                  </th>

                  <th className="px-6 py-4">
                    Code
                  </th>

                  <th className="px-6 py-4">
                    Stock
                  </th>

                  <th className="px-6 py-4">
                    Cost / Unit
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

                {filteredMaterials.map((material) => {

                  const stockStatus =
                    getStockStatus(material);

                  return (
                    <tr
                      key={material.id}
                      className="transition hover:bg-gray-50"
                    >

                      {/* MATERIAL */}
                      <td className="px-6 py-4">

                        <div className="font-semibold text-gray-900">
                          {material.name}
                        </div>

                        <div className="mt-1 text-xs text-gray-500">
                          ID: {material.id}
                        </div>

                      </td>

                      {/* CODE */}
                      <td className="px-6 py-4">

                        <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700">
                          {material.material_code}
                        </span>

                      </td>

                      {/* STOCK */}
                      <td className="px-6 py-4">

                        <div className="font-semibold text-gray-900">
                          {material.current_stock}{" "}
                          <span className="text-sm font-normal text-gray-500">
                            {material.unit}
                          </span>
                        </div>

                        <div className="mt-1 text-xs text-gray-500">
                          Minimum:{" "}
                          {material.minimum_stock}
                        </div>

                      </td>

                      {/* COST */}
                      <td className="px-6 py-4 text-sm font-semibold text-gray-800">
                        ₹
                        {Number(
                          material.cost_per_unit || 0
                        ).toLocaleString("en-IN")}
                      </td>

                      {/* STATUS */}
                      <td className="px-6 py-4">

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${stockStatus.className}`}
                        >
                          {stockStatus.text}
                        </span>

                      </td>

                      {/* ACTIONS */}
                      <td className="px-6 py-4">

                        <div className="flex flex-wrap justify-end gap-2">

                          <button
                            onClick={() =>
                              setReceiveMaterial(material)
                            }
                            className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm font-medium text-green-700 transition hover:bg-green-100"
                          >
                            Receive
                          </button>

                          <button
                            onClick={() =>
                              handleEdit(material.id)
                            }
                            className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-100"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(material.id)
                            }
                            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
                          >
                            Delete
                          </button>

                        </div>

                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* ================= RECEIVE MODAL ================= */}
      {receiveMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-6">

              <h2 className="text-xl font-bold text-gray-900">
                Receive Material
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Add stock for{" "}
                <span className="font-semibold text-gray-700">
                  {receiveMaterial.name}
                </span>
              </p>

            </div>

            <form
              onSubmit={handleReceive}
              className="space-y-5"
            >

              <div className="rounded-xl bg-gray-50 p-4">

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">
                    Current Stock
                  </span>

                  <span className="font-semibold text-gray-900">
                    {receiveMaterial.current_stock}{" "}
                    {receiveMaterial.unit}
                  </span>
                </div>

                <div className="mt-2 flex justify-between text-sm">
                  <span className="text-gray-500">
                    Minimum Stock
                  </span>

                  <span className="font-semibold text-gray-900">
                    {receiveMaterial.minimum_stock}{" "}
                    {receiveMaterial.unit}
                  </span>
                </div>

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Quantity to Receive
                </label>

                <input
                  type="number"
                  value={receiveQuantity}
                  onChange={(e) =>
                    setReceiveQuantity(e.target.value)
                  }
                  placeholder="Enter quantity"
                  min="0.01"
                  step="0.01"
                  required
                  autoFocus
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
                />

              </div>

              <div className="flex justify-end gap-3">

                <button
                  type="button"
                  onClick={() => {
                    setReceiveMaterial(null);
                    setReceiveQuantity("");
                  }}
                  className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
                >
                  Receive Stock
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}