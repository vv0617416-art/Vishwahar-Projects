
import { useEffect, useState } from "react";
import {
  FolderKanban,
  ListTodo,
  CheckCircle,
  Clock,
  Users,
} from "lucide-react";

import API from "../api/axios";
import DashboardLayout from "../layouts/DashboardLayout";

function ManagerDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchManagerDashboard();
  }, []);

  const fetchManagerDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const organizationResponse = await API.get(
        "/authservice/organizations/"
      );

      const organizations = organizationResponse.data;

      if (!organizations || organizations.length === 0) {
        setError("No organization found.");
        return;
      }

      const organizationId = organizations[0].id;

      const [projectsResponse, analyticsResponse] =
        await Promise.all([
          API.get("/projectservice/projects/", {
            params: { organization_id: organizationId },
          }),
          API.get("/analyticsservice/analytics/overview", {
            params: { organization_id: organizationId },
          }),
        ]);

      const projectData = Array.isArray(projectsResponse.data)
        ? projectsResponse.data
        : projectsResponse.data.projects || [];

      setProjects(projectData);
      setAnalytics(analyticsResponse.data);

    } catch (err) {
      console.error("Manager dashboard error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load manager dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      title: "My Projects",
      value: analytics?.total_projects ?? projects.length,
      icon: FolderKanban,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Tasks",
      value: analytics?.total_tasks ?? 0,
      icon: ListTodo,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Completed Tasks",
      value: analytics?.completed_tasks ?? 0,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Team Members",
      value: analytics?.team_members ?? analytics?.total_members ?? 0,
      icon: Users,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Project Manager Dashboard
          </h1>
          <p className="text-slate-500 mt-1">
            Monitor projects, tasks and team progress.
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl p-10 text-center shadow-sm">
            Loading manager dashboard...
          </div>
        ) : (
          <>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
                {error}
                <button
                  onClick={fetchManagerDashboard}
                  className="ml-3 underline font-semibold"
                >
                  Retry
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
              {stats.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="bg-white rounded-xl p-6 shadow-sm border border-slate-100"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-500">
                          {item.title}
                        </p>
                        <h2 className="text-3xl font-bold text-slate-800 mt-2">
                          {item.value}
                        </h2>
                      </div>

                      <div className={`p-4 rounded-xl ${item.color}`}>
                        <Icon size={25} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-100">
              <div className="p-6 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-800">
                  Managed Projects
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Projects in your organization
                </p>
              </div>

              {projects.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  No projects available.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {projects.map((project) => (
                    <div
                      key={project.id}
                      className="p-5 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
                          <FolderKanban size={20} />
                        </div>

                        <div>
                          <h3 className="font-semibold text-slate-800">
                            {project.name}
                          </h3>
                          <p className="text-sm text-slate-500">
                            {project.description || "No description"}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                        {project.status || "Active"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center gap-3 mb-3">
                  <Clock className="text-blue-600" size={22} />
                  <h3 className="font-bold text-slate-800">
                    Project Monitoring
                  </h3>
                </div>
                <p className="text-sm text-slate-500">
                  Monitor project status and deadlines.
                </p>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle className="text-green-600" size={22} />
                  <h3 className="font-bold text-slate-800">
                    Team Task Progress
                  </h3>
                </div>
                <p className="text-sm text-slate-500">
                  Track completed and pending team tasks.
                </p>
              </div>
            </div>
          </>
        )}

      </div>
    </DashboardLayout>
  );
}

export default ManagerDashboard;
