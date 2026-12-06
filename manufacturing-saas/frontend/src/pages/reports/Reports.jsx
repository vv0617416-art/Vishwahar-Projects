import { useState } from "react";
import api from "../../api/axios";

const reports = [
  {
    key: "monthly-production",
    title: "Monthly Production",
    description: "View monthly production report.",
    endpoint: "/reports/monthly-production",
  },
  {
    key: "top-products",
    title: "Top Products",
    description: "View top performing products.",
    endpoint: "/reports/top-products",
  },
  {
    key: "product-defect-rates",
    title: "Product Defect Rates",
    description: "View defect rates by product.",
    endpoint: "/reports/product-defect-rates",
  },
  {
    key: "delayed-orders",
    title: "Delayed Orders",
    description: "View delayed production orders.",
    endpoint: "/reports/delayed-orders",
  },
  {
    key: "rework-percentage",
    title: "Rework Percentage",
    description: "View rework percentage report.",
    endpoint: "/reports/rework-percentage",
  },
  {
    key: "operator-assignments",
    title: "Operator Assignments",
    description: "View operator assignment details.",
    endpoint: "/reports/operator-assignments",
  },
  {
    key: "common-defects",
    title: "Common Defects",
    description: "View commonly occurring defects.",
    endpoint: "/reports/common-defects",
  },
  {
    key: "monthly-material-consumption",
    title: "Monthly Material Consumption",
    description: "View monthly material consumption.",
    endpoint: "/reports/monthly-material-consumption",
  },
  {
    key: "quality-pass-fail",
    title: "Quality Pass / Fail",
    description: "View quality pass and fail report.",
    endpoint: "/reports/quality-pass-fail",
  },
  {
    key: "unused-machines",
    title: "Unused Machines",
    description: "View machines with no usage.",
    endpoint: "/reports/unused-machines",
  },
];

export default function Reports() {
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const viewReport = async (report) => {
    setLoading(true);
    setError("");
    setSelectedReport(report);
    setReportData(null);

    try {
      const response = await api.get(report.endpoint);
      setReportData(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          `Failed to load ${report.title}`
      );
    } finally {
      setLoading(false);
    }
  };

  const renderValue = (value, level = 0) => {
    if (value === null || value === undefined) {
      return "-";
    }

    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      return String(value);
    }

    if (Array.isArray(value)) {
      if (value.length === 0) {
        return (
          <span className="text-gray-500">
            No data available
          </span>
        );
      }

      return (
        <div className="space-y-3">
          {value.map((item, index) => (
            <div
              key={index}
              className="border rounded-lg p-4 bg-gray-50"
            >
              {renderValue(item, level + 1)}
            </div>
          ))}
        </div>
      );
    }

    if (typeof value === "object") {
      return (
        <div className="space-y-2">
          {Object.entries(value).map(
            ([key, item]) => (
              <div
                key={key}
                className="flex flex-col sm:flex-row sm:gap-3"
              >
                <span className="font-medium text-gray-700 capitalize">
                  {key.replaceAll("_", " ")}:
                </span>

                <div className="text-gray-600">
                  {renderValue(item, level + 1)}
                </div>
              </div>
            )
          )}
        </div>
      );
    }

    return String(value);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Reports
        </h1>

        <p className="text-gray-500 mt-1">
          Advanced SQL reports for production,
          quality, inventory and operations.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-100 border border-red-300 px-4 py-3 text-red-700">
          {Array.isArray(error)
            ? error.map((item, index) => (
                <div key={index}>
                  {item.msg || "Validation error"}
                </div>
              ))
            : error}
        </div>
      )}

      {/* Report Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.map((report) => (
          <div
            key={report.key}
            className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition"
          >
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                {report.title}
              </h2>

              <p className="text-sm text-gray-500 mt-2">
                {report.description}
              </p>
            </div>

            <button
              onClick={() => viewReport(report)}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg"
            >
              {loading &&
              selectedReport?.key === report.key
                ? "Loading..."
                : "View Report"}
            </button>
          </div>
        ))}
      </div>

      {/* Selected Report */}
      {selectedReport && (
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6 border-b flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                {selectedReport.title}
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                {selectedReport.endpoint}
              </p>
            </div>

            <button
              onClick={() => {
                setSelectedReport(null);
                setReportData(null);
                setError("");
              }}
              className="border border-gray-300 hover:bg-gray-100 px-4 py-2 rounded-lg"
            >
              Close
            </button>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="text-center py-8 text-gray-500">
                Loading report...
              </div>
            ) : error ? (
              <div className="text-red-600">
                Failed to load report.
              </div>
            ) : reportData === null ? (
              <div className="text-gray-500">
                No report data available.
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg border p-5 overflow-x-auto">
                {renderValue(reportData)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}