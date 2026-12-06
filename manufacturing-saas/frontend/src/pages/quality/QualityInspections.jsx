import { useState } from "react";
import api from "../../api/axios";

const emptyResult = {
  parameter_id: "",
  actual_value: "",
  remarks: "",
};

export default function QualityInspections() {
  const [batchId, setBatchId] = useState("");

  const [inspectionType, setInspectionType] =
    useState("");

  const [inspectionRemarks, setInspectionRemarks] =
    useState("");

  const [results, setResults] = useState([
    { ...emptyResult },
  ]);

  const [inspections, setInspections] = useState([]);

  const [selectedInspectionId, setSelectedInspectionId] =
    useState("");

  const [inspectionFile, setInspectionFile] =
    useState(null);

  const [loading, setLoading] = useState(false);
  const [loadingInspections, setLoadingInspections] =
    useState(false);
  const [uploading, setUploading] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =========================
  // RESULT CHANGE
  // =========================
  const handleResultChange = (
    index,
    field,
    value
  ) => {
    setResults((prev) =>
      prev.map((result, resultIndex) =>
        resultIndex === index
          ? {
              ...result,
              [field]: value,
            }
          : result
      )
    );
  };

  // =========================
  // ADD RESULT
  // =========================
  const addResult = () => {
    setResults((prev) => [
      ...prev,
      { ...emptyResult },
    ]);
  };

  // =========================
  // REMOVE RESULT
  // =========================
  const removeResult = (index) => {
    if (results.length === 1) return;

    setResults((prev) =>
      prev.filter(
        (_, resultIndex) =>
          resultIndex !== index
      )
    );
  };

  // =========================
  // CREATE INSPECTION
  // =========================
  const handleCreateInspection = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      if (!batchId) {
        setError("Please enter a Batch ID.");
        return;
      }

      const payload = {
        inspection_type: inspectionType,
        remarks: inspectionRemarks,
        results: results.map((result) => ({
          parameter_id: Number(
            result.parameter_id
          ),
          actual_value: Number(
            result.actual_value
          ),
          remarks: result.remarks,
        })),
      };

      const response = await api.post(
        `/batches/${batchId}/inspection`,
        payload
      );

      setSuccess(
        "Quality inspection created successfully."
      );

      // Backend response schema is shown as string,
      // so display it safely.
      console.log(
        "Create inspection response:",
        response.data
      );

      // Reset
      setInspectionType("");
      setInspectionRemarks("");
      setResults([{ ...emptyResult }]);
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
            "Unable to create inspection."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // GET BATCH INSPECTIONS
  // =========================
  const handleGetInspections = async (e) => {
    e.preventDefault();

    if (!batchId) {
      setError("Please enter a Batch ID.");
      return;
    }

    try {
      setLoadingInspections(true);
      setError("");
      setSuccess("");

      const response = await api.get(
        `/batches/${batchId}/inspection`
      );

      const data = response.data;

      if (Array.isArray(data)) {
        setInspections(data);
      } else if (data) {
        setInspections([data]);
      } else {
        setInspections([]);
      }

      setSuccess(
        "Batch inspections loaded successfully."
      );
    } catch (err) {
      setInspections([]);

      setError(
        err.response?.data?.detail ||
          "Unable to load batch inspections."
      );
    } finally {
      setLoadingInspections(false);
    }
  };

  // =========================
  // UPLOAD IMAGE
  // =========================
  const handleUploadImage = async (e) => {
    e.preventDefault();

    if (!selectedInspectionId) {
      setError(
        "Please enter an Inspection ID."
      );
      return;
    }

    if (!inspectionFile) {
      setError(
        "Please select an inspection image."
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
        inspectionFile
      );

      await api.post(
        `/batches/inspection/${selectedInspectionId}/upload-image`,
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

      setSuccess(
        "Inspection image uploaded successfully."
      );

      setInspectionFile(null);

      const fileInput =
        document.getElementById(
          "inspection-image"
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
            "Unable to upload inspection image."
        );
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* ================= HEADER ================= */}
      <div>
        <p className="text-sm font-semibold text-blue-600">
          Quality Control
        </p>

        <h1 className="mt-1 text-3xl font-bold text-gray-900">
          Quality Inspections
        </h1>

        <p className="mt-2 text-gray-500">
          Inspect production batches, record quality results and upload inspection images.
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

      {/* ================= BATCH ID ================= */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

        <h2 className="text-xl font-bold text-gray-900">
          Batch Selection
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Enter a production batch ID to create or view inspections.
        </p>

        <form
          onSubmit={handleGetInspections}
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
            className="flex-1 rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <button
            type="submit"
            disabled={loadingInspections}
            className="rounded-xl bg-gray-900 px-6 py-3 font-semibold text-white hover:bg-gray-800 disabled:opacity-60"
          >
            {loadingInspections
              ? "Loading..."
              : "Load Inspections"}
          </button>

        </form>

      </div>

      {/* ================= CREATE INSPECTION ================= */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

        <div className="mb-6">

          <h2 className="text-xl font-bold text-gray-900">
            Create Inspection
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Record inspection parameters and actual values for the selected batch.
          </p>

        </div>

        <form
          onSubmit={handleCreateInspection}
          className="space-y-6"
        >

          {/* INSPECTION TYPE */}
          <div>

            <label className="mb-2 block text-sm font-medium text-gray-700">
              Inspection Type
            </label>

            <input
              type="text"
              value={inspectionType}
              onChange={(e) =>
                setInspectionType(
                  e.target.value
                )
              }
              placeholder="e.g. Final Inspection"
              required
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

          </div>

          {/* REMARKS */}
          <div>

            <label className="mb-2 block text-sm font-medium text-gray-700">
              Inspection Remarks
            </label>

            <textarea
              value={inspectionRemarks}
              onChange={(e) =>
                setInspectionRemarks(
                  e.target.value
                )
              }
              placeholder="Enter inspection remarks"
              rows="3"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

          </div>

          {/* RESULTS */}
          <div>

            <div className="mb-4 flex items-center justify-between">

              <div>
                <h3 className="font-semibold text-gray-900">
                  Inspection Results
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  Add each quality parameter result.
                </p>
              </div>

              <button
                type="button"
                onClick={addResult}
                className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-100"
              >
                + Add Parameter
              </button>

            </div>

            <div className="space-y-4">

              {results.map(
                (result, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-gray-200 bg-gray-50 p-4"
                  >

                    <div className="mb-4 flex items-center justify-between">

                      <p className="font-semibold text-gray-800">
                        Parameter #{index + 1}
                      </p>

                      {results.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            removeResult(
                              index
                            )
                          }
                          className="text-sm font-medium text-red-600 hover:text-red-700"
                        >
                          Remove
                        </button>
                      )}

                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                      {/* PARAMETER ID */}
                      <div>

                        <label className="mb-2 block text-xs font-medium text-gray-600">
                          Parameter ID
                        </label>

                        <input
                          type="number"
                          value={
                            result.parameter_id
                          }
                          onChange={(e) =>
                            handleResultChange(
                              index,
                              "parameter_id",
                              e.target.value
                            )
                          }
                          placeholder="e.g. 2"
                          min="1"
                          required
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                      </div>

                      {/* ACTUAL VALUE */}
                      <div>

                        <label className="mb-2 block text-xs font-medium text-gray-600">
                          Actual Value
                        </label>

                        <input
                          type="number"
                          step="any"
                          value={
                            result.actual_value
                          }
                          onChange={(e) =>
                            handleResultChange(
                              index,
                              "actual_value",
                              e.target.value
                            )
                          }
                          placeholder="e.g. 10"
                          required
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                      </div>

                      {/* RESULT REMARKS */}
                      <div>

                        <label className="mb-2 block text-xs font-medium text-gray-600">
                          Remarks
                        </label>

                        <input
                          type="text"
                          value={
                            result.remarks
                          }
                          onChange={(e) =>
                            handleResultChange(
                              index,
                              "remarks",
                              e.target.value
                            )
                          }
                          placeholder="e.g. Within range"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                      </div>

                    </div>

                  </div>
                )
              )}

            </div>

          </div>

          {/* SUBMIT */}
          <div className="flex justify-end">

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loading
                ? "Creating..."
                : "Create Inspection"}
            </button>

          </div>

        </form>

      </div>

      {/* ================= INSPECTIONS ================= */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

        <div className="border-b border-gray-100 px-6 py-5">

          <h2 className="text-lg font-bold text-gray-900">
            Batch Inspections
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Inspections returned for Batch #{batchId || "—"}.
          </p>

        </div>

        {inspections.length === 0 ? (
          <div className="p-10 text-center">

            <div className="text-4xl">
              🔍
            </div>

            <p className="mt-4 font-semibold text-gray-700">
              No inspections loaded
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Enter a Batch ID and click Load Inspections.
            </p>

          </div>
        ) : (
          <div className="space-y-4 p-6">

            {inspections.map(
              (inspection, index) => {

                if (
                  typeof inspection !==
                  "object"
                ) {
                  return (
                    <div
                      key={index}
                      className="rounded-xl border border-gray-200 bg-gray-50 p-4"
                    >
                      <p className="text-sm text-gray-700">
                        {String(
                          inspection
                        )}
                      </p>
                    </div>
                  );
                }

                return (
                  <div
                    key={
                      inspection.id ||
                      index
                    }
                    className="rounded-xl border border-gray-200 bg-gray-50 p-5"
                  >

                    <div className="flex flex-col justify-between gap-3 md:flex-row">

                      <div>

                        <p className="font-semibold text-gray-900">
                          Inspection #
                          {inspection.id ||
                            index + 1}
                        </p>

                        {inspection.inspection_type && (
                          <p className="mt-1 text-sm text-gray-500">
                            Type:{" "}
                            {
                              inspection.inspection_type
                            }
                          </p>
                        )}

                      </div>

                      {inspection.status && (
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                          {
                            inspection.status
                          }
                        </span>
                      )}

                    </div>

                    {inspection.remarks && (
                      <p className="mt-4 text-sm text-gray-600">
                        {inspection.remarks}
                      </p>
                    )}

                    {/* RAW RESPONSE */}
                    <details className="mt-4">

                      <summary className="cursor-pointer text-sm font-medium text-blue-600">
                        View inspection data
                      </summary>

                      <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-slate-200">
                        {JSON.stringify(
                          inspection,
                          null,
                          2
                        )}
                      </pre>

                    </details>

                    {inspection.id && (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedInspectionId(
                            inspection.id
                          )
                        }
                        className="mt-4 rounded-lg border border-purple-200 bg-purple-50 px-4 py-2 text-sm font-semibold text-purple-600 hover:bg-purple-100"
                      >
                        Use Inspection #
                        {inspection.id} for Image Upload
                      </button>
                    )}

                  </div>
                );
              }
            )}

          </div>
        )}

      </div>

      {/* ================= IMAGE UPLOAD ================= */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

        <h2 className="text-xl font-bold text-gray-900">
          Upload Inspection Image
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Upload an image related to a quality inspection.
        </p>

        <form
          onSubmit={handleUploadImage}
          className="mt-6 space-y-5"
        >

          {/* INSPECTION ID */}
          <div>

            <label className="mb-2 block text-sm font-medium text-gray-700">
              Inspection ID
            </label>

            <input
              type="number"
              value={selectedInspectionId}
              onChange={(e) =>
                setSelectedInspectionId(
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
              Inspection Image
            </label>

            <input
              id="inspection-image"
              type="file"
              accept="image/*"
              onChange={(e) =>
                setInspectionFile(
                  e.target.files?.[0] ||
                    null
                )
              }
              required
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm"
            />

            {inspectionFile && (
              <p className="mt-2 text-xs text-gray-500">
                Selected:{" "}
                {inspectionFile.name}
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