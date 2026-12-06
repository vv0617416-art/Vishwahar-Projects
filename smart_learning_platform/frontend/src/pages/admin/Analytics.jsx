
import { useEffect, useState } from "react";
import {
  RefreshCw,
  BarChart3,
  Users,
  BookOpen,
  GraduationCap,
  ClipboardList,
  PlusCircle,
} from "lucide-react";

import {
  generateAnalytics,
  getAllAnalytics,
  getAnalyticsById,
} from "../../api/analyticsApi";

const Analytics = () => {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadAnalytics = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAllAnalytics();

      const reportList = Array.isArray(response)
        ? response
        : response.reports || [];

      setReports(reportList);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load analytics reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setError("");
    setMessage("");

    try {
      await generateAnalytics();

      setMessage("Analytics report generated successfully.");

      await loadAnalytics();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to generate analytics report."
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleViewReport = async (reportId) => {
    setError("");

    try {
      const response = await getAnalyticsById(reportId);

      setSelectedReport(response);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load report details."
      );
    }
  };

  const getReportData = (report) => {
    if (!report) return {};

    return (
      report.report_data ||
      report.data ||
      report.summary ||
      report
    );
  };

  const reportData = getReportData(selectedReport);

  const statistics = [
    {
      title: "Total Users",
      value:
        reportData.total_users ??
        reportData.users ??
        0,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Courses",
      value:
        reportData.total_courses ??
        reportData.courses ??
        0,
      icon: BookOpen,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Total Enrollments",
      value:
        reportData.total_enrollments ??
        reportData.enrollments ??
        0,
      icon: GraduationCap,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Total Assessments",
      value:
        reportData.total_assessments ??
        reportData.assessments ??
        0,
      icon: ClipboardList,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            Platform Analytics
          </h1>

          <p className="mt-2 text-secondary">
            Generate and monitor Smart Learning Platform reports.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={loadAnalytics}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-dark hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <PlusCircle size={17} />
            {generating ? "Generating..." : "Generate Report"}
          </button>
        </div>
      </div>

      {/* Success Message */}
      {message && (
        <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Selected Report Statistics */}
      {selectedReport && (
        <div className="mb-8">
          <h2 className="mb-5 text-xl font-bold text-dark">
            Selected Report Overview
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {statistics.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-secondary">
                        {item.title}
                      </p>

                      <h3 className="mt-3 text-2xl font-bold text-dark">
                        {item.value}
                      </h3>
                    </div>

                    <div className={`rounded-lg p-3 ${item.color}`}>
                      <Icon size={23} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-bold text-dark">
                Report Details
              </h3>

              <button
                onClick={() => setSelectedReport(null)}
                className="text-sm font-semibold text-primary hover:underline"
              >
                Close
              </button>
            </div>

            <pre className="overflow-x-auto rounded-lg bg-slate-50 p-4 text-xs text-slate-700">
              {JSON.stringify(selectedReport, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* Reports Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">
          <BarChart3 size={22} className="text-primary" />

          <h2 className="font-bold text-dark">
            Analytics Reports
          </h2>
        </div>

        {loading ? (
          <p className="p-8 text-center text-secondary">
            Loading analytics reports...
          </p>
        ) : reports.length === 0 ? (
          <p className="p-8 text-center text-secondary">
            No analytics reports available. Generate your first report.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-secondary">
                <tr>
                  <th className="px-6 py-4">Report ID</th>
                  <th className="px-6 py-4">Report Name</th>
                  <th className="px-6 py-4">Generated Date</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {reports.map((report) => (
                  <tr
                    key={report.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      {report.id}
                    </td>

                    <td className="px-6 py-4 font-medium text-dark">
                      {report.title ||
                        report.name ||
                        "Analytics Report"}
                    </td>

                    <td className="px-6 py-4 text-secondary">
                      {report.created_at
                        ? new Date(
                            report.created_at
                          ).toLocaleString()
                        : "-"}
                    </td>

                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleViewReport(report.id)}
                        className="rounded-lg bg-indigo-50 px-4 py-2 text-xs font-semibold text-primary hover:bg-indigo-100"
                      >
                        View Report
                      </button>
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
};

export default Analytics;
