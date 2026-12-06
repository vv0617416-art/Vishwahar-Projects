
import { useEffect, useState } from "react";
import {
  ChartNoAxesColumn,
  FolderKanban,
  ListTodo,
  CheckCircle,
  Clock,
  Users,
  RefreshCw,
  FilePlus,
  FileText,
} from "lucide-react";

import API from "../api/axios";
import DashboardLayout from "../layouts/DashboardLayout";

function Analytics() {
  const [organizationId, setOrganizationId] = useState(null);
  const [analytics, setAnalytics] = useState({});
  const [reports, setReports] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    project_id: "",
    report_type: "Project Summary",
    report_data: {
      description: "Project management analytics report",
    },
  });

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const orgResponse = await API.get(
        "/authservice/organizations/"
      );

      if (!orgResponse.data.length) {
        setError("No organization found.");
        return;
      }

      const orgId = orgResponse.data[0].id;
      setOrganizationId(orgId);

      const [analyticsResponse, reportsResponse, projectsResponse] =
        await Promise.all([
          API.get("/analyticsservice/analytics/overview", {
            params: { organization_id: orgId },
          }),
          API.get("/analyticsservice/analytics/reports", {
            params: { organization_id: orgId },
          }),
          API.get("/projectservice/projects/", {
            params: { organization_id: orgId },
          }),
        ]);

      setAnalytics(analyticsResponse.data || {});
      setReports(reportsResponse.data || []);
      setProjects(projectsResponse.data || []);
    } catch (err) {
      setError(
        typeof err.response?.data?.detail === "string"
          ? err.response.data.detail
          : "Unable to load analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreateReport = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      await API.post("/analyticsservice/analytics/reports", {
        organization_id: Number(organizationId),
        project_id: Number(formData.project_id),
        report_type: formData.report_type,
        report_data: formData.report_data,
      });

      setMessage("Analytics report created successfully!");

      setFormData({
        project_id: "",
        report_type: "Project Summary",
        report_data: {
          description: "Project management analytics report",
        },
      });

      await fetchAnalytics();
    } catch (err) {
      setError(
        typeof err.response?.data?.detail === "string"
          ? err.response.data.detail
          : "Unable to create report."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const stats = [
    {
      title: "Total Projects",
      value: analytics.total_projects ?? projects.length,
      icon: FolderKanban,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Tasks",
      value: analytics.total_tasks ?? 0,
      icon: ListTodo,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Completed Tasks",
      value: analytics.completed_tasks ?? 0,
      icon: CheckCircle,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Pending Tasks",
      value: analytics.pending_tasks ?? 0,
      icon: Clock,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Team Members",
      value: analytics.team_members ?? analytics.total_members ?? 0,
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Analytics
            </h1>
            <p className="text-slate-500 mt-1">
              Track project and task performance.
            </p>
          </div>

          <button
            onClick={fetchAnalytics}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg">
            {error}
          </div>
        )}

        {message && (
          <div className="bg-green-50 text-green-700 p-3 rounded-lg">
            {message}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl p-10 text-center text-slate-500">
            Loading analytics...
          </div>
        ) : (
          <>
            {/* Analytics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-5">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="bg-white rounded-xl border border-slate-200 shadow-sm p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-500">
                          {stat.title}
                        </p>
                        <h2 className="text-3xl font-bold text-slate-800 mt-2">
                          {stat.value}
                        </h2>
                      </div>

                      <div className={`p-3 rounded-lg ${stat.color}`}>
                        <Icon size={23} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Project Overview */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-5">
                <ChartNoAxesColumn className="text-blue-600" size={22} />
                <h2 className="text-lg font-semibold text-slate-800">
                  Project Overview
                </h2>
              </div>

              {projects.length === 0 ? (
                <p className="text-slate-500 text-center py-6">
                  No projects available.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b text-sm text-slate-500">
                        <th className="py-3 px-3">Project</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3">Start Date</th>
                        <th className="py-3 px-3">Deadline</th>
                      </tr>
                    </thead>

                    <tbody>
                      {projects.map((project) => (
                        <tr
                          key={project.id}
                          className="border-b last:border-0"
                        >
                          <td className="py-4 px-3 font-medium text-slate-800">
                            {project.name}
                          </td>
                          <td className="py-4 px-3">
                            <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs">
                              {project.status}
                            </span>
                          </td>
                          <td className="py-4 px-3 text-sm text-slate-600">
                            {project.start_date}
                          </td>
                          <td className="py-4 px-3 text-sm text-slate-600">
                            {project.deadline}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Create Report */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-5">
                  <FilePlus className="text-blue-600" size={22} />
                  <h2 className="text-lg font-semibold text-slate-800">
                    Create Analytics Report
                  </h2>
                </div>

                <form
                  onSubmit={handleCreateReport}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Project
                    </label>

                    <select
                      value={formData.project_id}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          project_id: e.target.value,
                        })
                      }
                      required
                      className="w-full border border-slate-300 rounded-lg px-3 py-2"
                    >
                      <option value="">Select Project</option>

                      {projects.map((project) => (
                        <option
                          key={project.id}
                          value={project.id}
                        >
                          {project.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Report Type
                    </label>

                    <select
                      value={formData.report_type}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          report_type: e.target.value,
                        })
                      }
                      className="w-full border border-slate-300 rounded-lg px-3 py-2"
                    >
                      <option value="Project Summary">
                        Project Summary
                      </option>
                      <option value="Task Report">
                        Task Report
                      </option>
                      <option value="Performance Report">
                        Performance Report
                      </option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || projects.length === 0}
                    className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {submitting ? "Creating..." : "Generate Report"}
                  </button>
                </form>
              </div>

              {/* Reports List */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-5">
                  <FileText className="text-blue-600" size={22} />
                  <h2 className="text-lg font-semibold text-slate-800">
                    Generated Reports
                  </h2>
                </div>

                {reports.length === 0 ? (
                  <p className="text-slate-500 text-center py-6">
                    No reports generated yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reports.map((report) => (
                      <div
                        key={report.id}
                        className="border border-slate-200 rounded-lg p-4"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="font-semibold text-slate-800">
                              {report.report_type}
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">
                              Report ID: {report.id} | Project ID: {report.project_id}
                            </p>
                          </div>

                          <FileText className="text-blue-600" size={22} />
                        </div>

                        <p className="text-xs text-slate-400 mt-3">
                          {report.created_at
                            ? new Date(report.created_at).toLocaleString()
                            : ""}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Analytics;
