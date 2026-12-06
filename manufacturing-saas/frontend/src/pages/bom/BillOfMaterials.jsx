import { useEffect, useState } from "react";
import api from "../../api/axios";

const emptyForm = {
  product_id: "",
  material_id: "",
  required_quantity: "",
};

export default function BillOfMaterials() {
  const [boms, setBoms] = useState([]);
  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);

  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");

  // =========================
  // LOAD BOMs
  // =========================
  const fetchBoms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bill-of-materials");

      setBoms(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load bill of materials."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // LOAD PRODUCTS
  // =========================
  const fetchProducts = async () => {
    try {
      const response = await api.get("/products");

      setProducts(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      console.error("Products loading error:", err);
    }
  };

  // =========================
  // LOAD MATERIALS
  // =========================
  const fetchMaterials = async () => {
    try {
      const response = await api.get("/materials");

      setMaterials(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      console.error("Materials loading error:", err);
    }
  };

  useEffect(() => {
    fetchBoms();
    fetchProducts();
    fetchMaterials();
  }, []);

  // =========================
  // GET PRODUCT NAME
  // =========================
  const getProduct = (productId) => {
    return products.find(
      (product) => product.id === productId
    );
  };

  // =========================
  // GET MATERIAL NAME
  // =========================
  const getMaterial = (materialId) => {
    return materials.find(
      (material) => material.id === materialId
    );
  };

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
  // CREATE / UPDATE BOM
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        product_id: Number(form.product_id),
        material_id: Number(form.material_id),
        required_quantity: Number(
          form.required_quantity
        ),
      };

      if (editingId) {
        await api.put(
          `/bill-of-materials/${editingId}`,
          payload
        );
      } else {
        await api.post(
          "/bill-of-materials",
          payload
        );
      }

      resetForm();
      await fetchBoms();
    } catch (err) {
      const detail = err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map((item) => item.msg)
            .join(", ")
        );
      } else {
        setError(
          detail ||
            "Unable to save bill of material."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // EDIT BOM
  // =========================
  const handleEdit = async (id) => {
    try {
      setError("");

      const response = await api.get(
        `/bill-of-materials/${id}`
      );

      const bom = response.data;

      setForm({
        product_id: bom.product_id ?? "",
        material_id: bom.material_id ?? "",
        required_quantity:
          bom.required_quantity ?? "",
      });

      setEditingId(id);
      setShowForm(true);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load BOM details."
      );
    }
  };

  // =========================
  // DELETE BOM
  // =========================
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this Bill of Material?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await api.delete(
        `/bill-of-materials/${id}`
      );

      await fetchBoms();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete BOM."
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
  const filteredBoms = boms.filter((bom) => {
    const product = getProduct(bom.product_id);
    const material = getMaterial(bom.material_id);

    const searchText = search.toLowerCase();

    return (
      String(bom.id).includes(searchText) ||
      product?.name
        ?.toLowerCase()
        .includes(searchText) ||
      product?.sku
        ?.toLowerCase()
        .includes(searchText) ||
      material?.name
        ?.toLowerCase()
        .includes(searchText) ||
      material?.material_code
        ?.toLowerCase()
        .includes(searchText)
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
            Bill of Materials
          </h1>

          <p className="mt-2 text-gray-500">
            Define the materials required to manufacture each product.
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
            : "+ Add BOM"}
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
                ? "Update Bill of Material"
                : "Create Bill of Material"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Select a product, material and required quantity.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* PRODUCT */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Product
                </label>

                <select
                  name="product_id"
                  value={form.product_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">
                    Select Product
                  </option>

                  {products.map((product) => (
                    <option
                      key={product.id}
                      value={product.id}
                    >
                      {product.name}{" "}
                      {product.sku
                        ? `(${product.sku})`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* MATERIAL */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Raw Material
                </label>

                <select
                  name="material_id"
                  value={form.material_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">
                    Select Material
                  </option>

                  {materials.map((material) => (
                    <option
                      key={material.id}
                      value={material.id}
                    >
                      {material.name}{" "}
                      {material.material_code
                        ? `(${material.material_code})`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {/* QUANTITY */}
            <div className="max-w-md">

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Required Quantity
              </label>

              <input
                type="number"
                name="required_quantity"
                value={form.required_quantity}
                onChange={handleChange}
                placeholder="e.g. 2"
                min="0.01"
                step="0.01"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-2 text-xs text-gray-500">
                Quantity of material required to produce one unit of the selected product.
              </p>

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
                  ? "Update BOM"
                  : "Create BOM"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* ================= LIST ================= */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

        {/* LIST HEADER */}
        <div className="flex flex-col gap-4 border-b border-gray-100 px-6 py-5 md:flex-row md:items-center md:justify-between">

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              BOM List
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredBoms.length} BOM item(s)
            </p>
          </div>

          <div className="flex gap-3">

            <input
              type="text"
              placeholder="Search BOM..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <button
              onClick={fetchBoms}
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Refresh
            </button>

          </div>

        </div>

        {/* ================= TABLE ================= */}
        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading BOMs...
          </div>
        ) : filteredBoms.length === 0 ? (
          <div className="p-12 text-center">

            <div className="text-4xl">
              🧩
            </div>

            <p className="mt-4 font-semibold text-gray-700">
              No BOM items found
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Create a BOM to define the materials required for a product.
            </p>

          </div>
        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">

                <tr>
                  <th className="px-6 py-4">
                    BOM ID
                  </th>

                  <th className="px-6 py-4">
                    Product
                  </th>

                  <th className="px-6 py-4">
                    Material
                  </th>

                  <th className="px-6 py-4">
                    Required Quantity
                  </th>

                  <th className="px-6 py-4 text-right">
                    Actions
                  </th>
                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredBoms.map((bom) => {

                  const product =
                    getProduct(bom.product_id);

                  const material =
                    getMaterial(bom.material_id);

                  return (
                    <tr
                      key={bom.id}
                      className="transition hover:bg-gray-50"
                    >

                      {/* BOM ID */}
                      <td className="px-6 py-4">

                        <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-semibold text-gray-700">
                          #{bom.id}
                        </span>

                      </td>

                      {/* PRODUCT */}
                      <td className="px-6 py-4">

                        <div className="font-semibold text-gray-900">
                          {product?.name ||
                            `Product #${bom.product_id}`}
                        </div>

                        {product?.sku && (
                          <div className="mt-1 text-xs text-gray-500">
                            SKU: {product.sku}
                          </div>
                        )}

                      </td>

                      {/* MATERIAL */}
                      <td className="px-6 py-4">

                        <div className="font-semibold text-gray-900">
                          {material?.name ||
                            `Material #${bom.material_id}`}
                        </div>

                        {material?.material_code && (
                          <div className="mt-1 text-xs text-gray-500">
                            Code: {material.material_code}
                          </div>
                        )}

                      </td>

                      {/* QUANTITY */}
                      <td className="px-6 py-4">

                        <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700">
                          {bom.required_quantity}
                        </span>

                        {material?.unit && (
                          <span className="ml-2 text-sm text-gray-500">
                            {material.unit}
                          </span>
                        )}

                      </td>

                      {/* ACTIONS */}
                      <td className="px-6 py-4">

                        <div className="flex justify-end gap-2">

                          <button
                            onClick={() =>
                              handleEdit(bom.id)
                            }
                            className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-100"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(bom.id)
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

    </div>
  );
}