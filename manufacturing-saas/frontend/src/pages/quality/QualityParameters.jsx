import { useEffect, useState } from "react";
import api from "../../api/axios";

const emptyForm = {
  product_id: "",
  parameter_name: "",
  minimum_value: "",
  maximum_value: "",
  unit: "",
  is_required: true,
};

export default function QualityParameters() {
  const [products, setProducts] = useState([]);
  const [parameters, setParameters] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [selectedProductId, setSelectedProductId] =
    useState("");

  const [loadingProducts, setLoadingProducts] =
    useState(true);

  const [loadingParameters, setLoadingParameters] =
    useState(false);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);

  // =========================
  // GET PRODUCTS
  // =========================
  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);

      const response = await api.get("/products");

      setProducts(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load products."
      );
    } finally {
      setLoadingProducts(false);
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
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  // =========================
  // LIST PARAMETERS
  // =========================
  const handleLoadParameters = async (
    productId = selectedProductId
  ) => {
    if (!productId) {
      setError("Please select a product.");
      return;
    }

    try {
      setLoadingParameters(true);
      setError("");
      setSuccess("");

      const response = await api.get(
        "/quality-parameters",
        {
          params: {
            product_id: Number(productId),
          },
        }
      );

      const data = response.data;

      if (Array.isArray(data)) {
        setParameters(data);
      } else if (data) {
        setParameters([data]);
      } else {
        setParameters([]);
      }
    } catch (err) {
      setParameters([]);

      const detail =
        err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map((item) => item.msg)
            .join(", ")
        );
      } else {
        setError(
          detail ||
            "Unable to load quality parameters."
        );
      }
    } finally {
      setLoadingParameters(false);
    }
  };

  // =========================
  // PRODUCT SELECT
  // =========================
  const handleProductSelect = (e) => {
    const productId = e.target.value;

    setSelectedProductId(productId);

    setForm((prev) => ({
      ...prev,
      product_id: productId,
    }));

    if (productId) {
      handleLoadParameters(productId);
    } else {
      setParameters([]);
    }
  };

  // =========================
  // CREATE PARAMETER
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        product_id: Number(form.product_id),
        parameter_name:
          form.parameter_name,
        minimum_value: Number(
          form.minimum_value
        ),
        maximum_value: Number(
          form.maximum_value
        ),
        unit: form.unit,
        is_required: form.is_required,
      };

      const response = await api.post(
        "/quality-parameters",
        payload
      );

      setSuccess(
        "Quality parameter created successfully."
      );

      // Reset form
      setForm({
        ...emptyForm,
        product_id: form.product_id,
      });

      setShowForm(false);

      // Refresh selected product parameters
      await handleLoadParameters(
        form.product_id
      );

      console.log(
        "Created parameter:",
        response.data
      );
    } catch (err) {
      const detail =
        err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map((item) => item.msg)
            .join(", ")
        );
      } else {
        setError(
          detail ||
            "Unable to create quality parameter."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // GET PRODUCT
  // =========================
  const getProduct = (productId) => {
    return products.find(
      (product) =>
        product.id === productId
    );
  };

  return (
    <div className="space-y-6">

      {/* ================= HEADER ================= */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">

        <div>
          <p className="text-sm font-semibold text-blue-600">
            Quality Control
          </p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Quality Parameters
          </h1>

          <p className="mt-2 text-gray-500">
            Define quality standards and acceptable measurement ranges for products.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            setShowForm(!showForm)
          }
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          {showForm
            ? "Close Form"
            : "+ Add Parameter"}
        </button>

      </div>

      {/* ================= ERROR ================= */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ================= SUCCESS ================= */}
      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* ================= PRODUCT FILTER ================= */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

        <div className="mb-5">

          <h2 className="text-lg font-bold text-gray-900">
            Select Product
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Quality parameters are managed product-wise.
          </p>

        </div>

        <div className="flex flex-col gap-3 md:flex-row">

          <select
            value={selectedProductId}
            onChange={handleProductSelect}
            disabled={loadingProducts}
            className="flex-1 rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">
              {loadingProducts
                ? "Loading products..."
                : "Select Product"}
            </option>

            {products.map((product) => (
              <option
                key={product.id}
                value={product.id}
              >
                {product.name}
                {product.sku
                  ? ` (${product.sku})`
                  : ""}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() =>
              handleLoadParameters()
            }
            disabled={
              !selectedProductId ||
              loadingParameters
            }
            className="rounded-xl bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingParameters
              ? "Loading..."
              : "Load Parameters"}
          </button>

        </div>

      </div>

      {/* ================= CREATE FORM ================= */}
      {showForm && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="mb-6">

            <h2 className="text-xl font-bold text-gray-900">
              Create Quality Parameter
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Define the acceptable quality range for a product.
            </p>

          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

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
                disabled={loadingProducts}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">
                  Select Product
                </option>

                {products.map((product) => (
                  <option
                    key={product.id}
                    value={product.id}
                  >
                    {product.name}
                    {product.sku
                      ? ` (${product.sku})`
                      : ""}
                  </option>
                ))}
              </select>

            </div>

            {/* PARAMETER NAME */}
            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Parameter Name
              </label>

              <input
                type="text"
                name="parameter_name"
                value={
                  form.parameter_name
                }
                onChange={handleChange}
                placeholder="e.g. Bolt Diameter"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {/* VALUES */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

              {/* MIN */}
              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Minimum Value
                </label>

                <input
                  type="number"
                  step="any"
                  name="minimum_value"
                  value={
                    form.minimum_value
                  }
                  onChange={handleChange}
                  placeholder="e.g. 9"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>

              {/* MAX */}
              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Maximum Value
                </label>

                <input
                  type="number"
                  step="any"
                  name="maximum_value"
                  value={
                    form.maximum_value
                  }
                  onChange={handleChange}
                  placeholder="e.g. 11"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                  placeholder="e.g. mm"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>

            </div>

            {/* REQUIRED */}
            <div className="rounded-xl bg-gray-50 p-4">

              <label className="flex cursor-pointer items-center gap-3">

                <input
                  type="checkbox"
                  name="is_required"
                  checked={
                    form.is_required
                  }
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />

                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Required Parameter
                  </p>

                  <p className="text-xs text-gray-500">
                    Mark this parameter as mandatory during inspection.
                  </p>
                </div>

              </label>

            </div>

            {/* ACTIONS */}
            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={() => {
                  setForm(emptyForm);
                  setShowForm(false);
                }}
                className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Creating..."
                  : "Create Parameter"}
              </button>

            </div>

          </form>

        </div>
      )}

      {/* ================= PARAMETERS LIST ================= */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-6 py-5 md:flex-row md:items-center">

          <div>

            <h2 className="text-lg font-bold text-gray-900">
              Quality Parameter List
            </h2>

            <p className="mt-1 text-sm text-gray-500">

              {selectedProductId
                ? `Parameters for ${
                    getProduct(
                      Number(
                        selectedProductId
                      )
                    )?.name ||
                    `Product #${selectedProductId}`
                  }`
                : "Select a product to view parameters."}

            </p>

          </div>

          {selectedProductId && (
            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600">
              {parameters.length} parameter
              {parameters.length !== 1
                ? "s"
                : ""}
            </span>
          )}

        </div>

        {!selectedProductId ? (
          <div className="p-12 text-center">

            <div className="text-5xl">
              📏
            </div>

            <p className="mt-4 font-semibold text-gray-700">
              Select a product
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Choose a product above to view its quality parameters.
            </p>

          </div>
        ) : loadingParameters ? (
          <div className="p-12 text-center text-gray-500">
            Loading quality parameters...
          </div>
        ) : parameters.length === 0 ? (
          <div className="p-12 text-center">

            <div className="text-5xl">
              📋
            </div>

            <p className="mt-4 font-semibold text-gray-700">
              No quality parameters found
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Add a quality parameter for this product.
            </p>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">

                <tr>

                  <th className="px-6 py-4">
                    Parameter
                  </th>

                  <th className="px-6 py-4">
                    Product
                  </th>

                  <th className="px-6 py-4">
                    Minimum
                  </th>

                  <th className="px-6 py-4">
                    Maximum
                  </th>

                  <th className="px-6 py-4">
                    Unit
                  </th>

                  <th className="px-6 py-4">
                    Required
                  </th>

                  <th className="px-6 py-4">
                    ID
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {parameters.map(
                  (parameter, index) => {

                    const product =
                      getProduct(
                        parameter.product_id
                      );

                    return (
                      <tr
                        key={
                          parameter.id ||
                          index
                        }
                        className="transition hover:bg-gray-50"
                      >

                        <td className="px-6 py-4">

                          <p className="font-semibold text-gray-900">
                            {
                              parameter.parameter_name
                            }
                          </p>

                        </td>

                        <td className="px-6 py-4">

                          <p className="font-medium text-gray-800">
                            {product?.name ||
                              `Product #${parameter.product_id}`}
                          </p>

                          {product?.sku && (
                            <p className="mt-1 text-xs text-gray-500">
                              {product.sku}
                            </p>
                          )}

                        </td>

                        <td className="px-6 py-4">

                          <span className="font-semibold text-gray-900">
                            {
                              parameter.minimum_value
                            }
                          </span>

                        </td>

                        <td className="px-6 py-4">

                          <span className="font-semibold text-gray-900">
                            {
                              parameter.maximum_value
                            }
                          </span>

                        </td>

                        <td className="px-6 py-4">

                          <span className="rounded-lg bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                            {parameter.unit}
                          </span>

                        </td>

                        <td className="px-6 py-4">

                          {parameter.is_required ? (
                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                              Required
                            </span>
                          ) : (
                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                              Optional
                            </span>
                          )}

                        </td>

                        <td className="px-6 py-4 text-sm text-gray-500">
                          #{parameter.id}
                        </td>

                      </tr>
                    );
                  }
                )}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  );
}