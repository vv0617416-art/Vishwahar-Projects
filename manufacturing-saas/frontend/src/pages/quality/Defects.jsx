import { useState } from "react";
import api from "../../api/axios";

const emptyForm = {
  defect_type: "",
  description: "",
  quantity: "",
  severity: "",
};

export default function Defects() {
  const [batchId, setBatchId] = useState("");

  const [form, setForm] = useState(emptyForm);

  const [defects, setDefects] = useState([]);

  const [selectedDefectId, setSelectedDefectId] =
    useState("");

  const [defectFile, setDefectFile] =
    useState(null);

  const [loading, setLoading] = useState(false);
  const [loadingDefects, setLoadingDefects] =
    useState(false);
  const [uploading, setUploading] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
  // CREATE DEFECT
  // =========================
  const handleCreateDefect = async (e) => {
    e.preventDefault();

    if (!batchId) {
      setError("Please enter a Batch ID.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const payload = {
        defect_type: form.defect_type,
        description: form.description,
        quantity: Number(form.quantity),
        severity: form.severity,
      };

      const response = await api.post(
        `/batches/${batchId}/defects`,
        payload
      );

      setSuccess(
        "Defect created successfully."
      );

      console.log(
        "Created defect:",
        response.data
      );

      setForm(emptyForm);

      // Refresh defects for current batch
      await handleGetDefects(null, false);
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
            "Unable to create defect."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // GET BATCH DEFECTS
  // =========================
  const handleGetDefects = async (
    e = null,
    showMessage = true
  ) => {
    if (e) {
      e.preventDefault();
    }

    if (!batchId) {
      setError("Please enter a Batch ID.");
      return;
    }

    try {
      setLoadingDefects(true);
      setError("");

      if (showMessage) {
        setSuccess("");
      }

      const response = await api.get(
        `/batches/${batchId}/defects`
      );

      const data = response.data;

      if (Array.isArray(data)) {
        setDefects(data);
      } else if (data) {
        setDefects([data]);
      } else {
        setDefects([]);
      }

      if (showMessage) {
        setSuccess(
          "Batch defects loaded successfully."
        );
      }
    } catch (err) {
      setDefects([]);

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
            "Unable to load batch defects."
        );
      }
    } finally {
      setLoadingDefects(false);
    }
  };

  // =========================
  // UPLOAD DEFECT IMAGE
  // =========================
  const handleUploadImage = async (e) => {
    e.preventDefault();

    if (!selectedDefectId) {
      setError(
        "Please enter or select a Defect ID."
      );
      return;
    }

    if (!defectFile) {
      setError(
        "Please select a defect image."
      );
      return;
    }

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const formData = new FormData();

      formData.append(
        "file",
        defectFile
      );

      await api.post(
        `/batches/defects/${selectedDefectId}/upload-image`,
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

      setSuccess(
        "Defect image uploaded successfully."
      );

      setDefectFile(null);

      const fileInput =
        document.getElementById(
          "defect-image"
        );

      if (fileInput) {
        fileInput.value = "";
      }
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
            "Unable to upload defect image."
        );
      }
    } finally {
      setUploading(false);
    }
  };

  // =========================
  // SEVERITY STYLE
  // =========================
  const getSeverityStyle = (severity) => {
    switch (severity?.toUpperCase()) {
      case "LOW":
        return "bg-green-100 text-green-700";

      case "MEDIUM":
        return "bg-yellow-100 text-yellow-700";

      case "HIGH":
        return "bg-orange-100 text-orange-700";

      case "CRITICAL":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">

      {/* ================= HEADER ================= */}
      <div>
        <p className="text-sm font-semibold text-red-600">
          Quality Control
        </p>

        <h1 className="mt-1 text-3xl font-bold text-gray-900">
          Defects
        </h1>

        <p className="mt-2 text-gray-500">
          Record, review and document production defects.
        </p>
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

      {/* ================= BATCH SELECTION ================= */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-bold text-gray-900">
          Select Production Batch
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Enter a batch ID to view and manage its defects.
        </p>

        <form
          onSubmit={handleGetDefects}
          className="mt-5 flex flex-col gap-3 sm:flex-row"
        >

          <input
            type="number"
            value={batchId}
            onChange={(e) =>
              setBatchId(e.target.value)
            }
            placeholder="Enter Batch ID"
            min="1"
            required
            className="flex-1 rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
          />

          <button
            type="submit"
            disabled={loadingDefects}
            className="rounded-xl bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-800 disabled:opacity-60"
          >
            {loadingDefects
              ? "Loading..."
              : "Load Defects"}
          </button>

        </form>

      </div>

      {/* ================= CREATE DEFECT ================= */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

        <div className="mb-6">

          <h2 className="text-xl font-bold text-gray-900">
            Report Defect
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Record a defect found during production or quality inspection.
          </p>

        </div>

        <form
          onSubmit={handleCreateDefect}
          className="space-y-5"
        >

          {/* DEFECT TYPE */}
          <div>

            <label className="mb-2 block text-sm font-medium text-gray-700">
              Defect Type
            </label>

            <input
              type="text"
              name="defect_type"
              value={form.defect_type}
              onChange={handleChange}
              placeholder="e.g. Surface Crack"
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />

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
              placeholder="Describe the defect..."
              rows="4"
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />

          </div>

          {/* QUANTITY + SEVERITY */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            {/* QUANTITY */}
            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Defect Quantity
              </label>

              <input
                type="number"
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                placeholder="e.g. 5"
                min="1"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />

            </div>

            {/* SEVERITY */}
            <div>

              <label className="mb-2 block text-sm font-medium text-gray-700">
                Severity
              </label>

              <select
                name="severity"
                value={form.severity}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
              >
                <option value="">
                  Select Severity
                </option>

                <option value="LOW">
                  Low
                </option>

                <option value="MEDIUM">
                  Medium
                </option>

                <option value="HIGH">
                  High
                </option>

                <option value="CRITICAL">
                  Critical
                </option>

              </select>

            </div>

          </div>

          {/* SUBMIT */}
          <div className="flex justify-end">

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {loading
                ? "Creating..."
                : "Create Defect"}
            </button>

          </div>

        </form>

      </div>

      {/* ================= DEFECT LIST ================= */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

        <div className="border-b border-gray-100 px-6 py-5">

          <h2 className="text-lg font-bold text-gray-900">
            Batch Defects
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Defects recorded for Batch #{batchId || "—"}.
          </p>

        </div>

        {defects.length === 0 ? (
          <div className="p-12 text-center">

            <div className="text-5xl">
              ⚠️
            </div>

            <p className="mt-4 font-semibold text-gray-700">
              No defects loaded
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Enter a Batch ID and click Load Defects.
            </p>

          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">

                <tr>

                  <th className="px-6 py-4">
                    Defect
                  </th>

                  <th className="px-6 py-4">
                    Description
                  </th>

                  <th className="px-6 py-4">
                    Quantity
                  </th>

                  <th className="px-6 py-4">
                    Severity
                  </th>

                  <th className="px-6 py-4">
                    ID
                  </th>

                  <th className="px-6 py-4 text-right">
                    Action
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {defects.map(
                  (defect, index) => {

                    if (
                      typeof defect !==
                      "object"
                    ) {
                      return (
                        <tr key={index}>
                          <td
                            colSpan="6"
                            className="px-6 py-5 text-sm text-gray-600"
                          >
                            {String(defect)}
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr
                        key={
                          defect.id ||
                          index
                        }
                        className="transition hover:bg-gray-50"
                      >

                        {/* TYPE */}
                        <td className="px-6 py-4">

                          <p className="font-semibold text-gray-900">
                            {
                              defect.defect_type ||
                              "Unknown"
                            }
                          </p>

                        </td>

                        {/* DESCRIPTION */}
                        <td className="max-w-xs px-6 py-4">

                          <p className="truncate text-sm text-gray-600">
                            {
                              defect.description ||
                              "—"
                            }
                          </p>

                        </td>

                        {/* QUANTITY */}
                        <td className="px-6 py-4">

                          <span className="font-semibold text-gray-900">
                            {
                              defect.quantity ??
                              "—"
                            }
                          </span>

                        </td>

                        {/* SEVERITY */}
                        <td className="px-6 py-4">

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getSeverityStyle(
                              defect.severity
                            )}`}
                          >
                            {defect.severity ||
                              "—"}
                          </span>

                        </td>

                        {/* ID */}
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {defect.id
                            ? `#${defect.id}`
                            : "—"}
                        </td>

                        {/* IMAGE */}
                        <td className="px-6 py-4 text-right">

                          {defect.id && (
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedDefectId(
                                  defect.id
                                )
                              }
                              className="rounded-lg border border-purple-200 bg-purple-50 px-3 py-2 text-sm font-semibold text-purple-600 hover:bg-purple-100"
                            >
                              Use for Image
                            </button>
                          )}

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

      {/* ================= IMAGE UPLOAD ================= */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

        <div className="mb-6">

          <h2 className="text-xl font-bold text-gray-900">
            Upload Defect Image
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Attach an image as evidence for a recorded defect.
          </p>

        </div>

        <form
          onSubmit={handleUploadImage}
          className="space-y-5"
        >

          {/* DEFECT ID */}
          <div>

            <label className="mb-2 block text-sm font-medium text-gray-700">
              Defect ID
            </label>

            <input
              type="number"
              value={selectedDefectId}
              onChange={(e) =>
                setSelectedDefectId(
                  e.target.value
                )
              }
              placeholder="e.g. 2"
              min="1"
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />

          </div>

          {/* FILE */}
          <div>

            <label className="mb-2 block text-sm font-medium text-gray-700">
              Defect Image
            </label>

            <input
              id="defect-image"
              type="file"
              accept="image/*"
              onChange={(e) =>
                setDefectFile(
                  e.target.files?.[0] ||
                    null
                )
              }
              required
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm"
            />

            {defectFile && (
              <p className="mt-2 text-xs text-gray-500">
                Selected:{" "}
                {defectFile.name}
              </p>
            )}

          </div>

          <div className="flex justify-end">

            <button
              type="submit"
              disabled={uploading}
              className="rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-700 disabled:opacity-60"
            >
              {uploading
                ? "Uploading..."
                : "Upload Image"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}