
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FolderKanban,
  CalendarDays,
  User,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";

import API from "../api/axios";
import DashboardLayout from "../layouts/DashboardLayout";

function ProjectDetails() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProjectDetails();
  }, [projectId]);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        `/projectservice/projects/${projectId}`
      );

      setProject(response.data);

    } catch (err) {
      console.error("Project details error:", err.response?.data || err);

      setError(
        err.response?.data?.detail ||
        "Unable to load project details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Project Details
            </h1>

            <p className="text-slate-500 mt-1">
              View complete project information.
            </p>
          </div>

          <button
            onClick={() => navigate("/projects")}
            className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50"
          >
            <ArrowLeft size={18} />
            Back to Projects
          </button>

        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-xl p-10 text-center">
            <p className="text-slate-500">
              Loading project details...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-5 rounded-xl">
            <p>{error}</p>

            <button
              onClick={fetchProjectDetails}
              className="mt-3 flex items-center gap-2 underline font-semibold"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Project Details */}
        {!loading && !error && project && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">

            <div className="bg-blue-600 p-8 text-white">

              <div className="flex items-center gap-4">

                <div className="bg-white/20 p-4 rounded-xl">
                  <FolderKanban size={32} />
                </div>

                <div>
                  <p className="text-blue-100 text-sm">
                    Project #{project.id}
                  </p>

                  <h2 className="text-2xl font-bold mt-1">
                    {project.name}
                  </h2>
                </div>

              </div>

            </div>

            <div className="p-8 space-y-8">

              {/* Status */}
              <div>
                <p className="text-sm text-slate-500 mb-2">
                  Project Status
                </p>

                <span className="inline-block bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold">
                  {project.status}
                </span>
              </div>

              {/* Description */}
              <div>
                <h3 className="font-bold text-slate-800 mb-2">
                  Project Description
                </h3>

                <p className="text-slate-600 leading-7">
                  {project.description || "No description available."}
                </p>
              </div>

              {/* Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div className="bg-slate-50 p-5 rounded-xl">
                  <div className="flex items-center gap-3 mb-3">
                    <CalendarDays className="text-blue-600" />

                    <h3 className="font-semibold text-slate-700">
                      Start Date
                    </h3>
                  </div>

                  <p className="text-lg font-bold text-slate-800">
                    {project.start_date || "Not set"}
                  </p>
                </div>

                <div className="bg-slate-50 p-5 rounded-xl">
                  <div className="flex items-center gap-3 mb-3">
                    <CalendarDays className="text-orange-600" />

                    <h3 className="font-semibold text-slate-700">
                      Deadline
                    </h3>
                  </div>

                  <p className="text-lg font-bold text-slate-800">
                    {project.deadline || "Not set"}
                  </p>
                </div>

                <div className="bg-slate-50 p-5 rounded-xl">
                  <div className="flex items-center gap-3 mb-3">
                    <User className="text-purple-600" />

                    <h3 className="font-semibold text-slate-700">
                      Project Manager ID
                    </h3>
                  </div>

                  <p className="text-lg font-bold text-slate-800">
                    {project.project_manager_id}
                  </p>
                </div>

                <div className="bg-slate-50 p-5 rounded-xl">
                  <div className="flex items-center gap-3 mb-3">
                    <FolderKanban className="text-green-600" />

                    <h3 className="font-semibold text-slate-700">
                      Organization ID
                    </h3>
                  </div>

                  <p className="text-lg font-bold text-slate-800">
                    {project.organization_id}
                  </p>
                </div>

              </div>

            </div>

          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

export default ProjectDetails;
