
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FolderKanban,
  CalendarDays,
  User,
  RefreshCw,
  Eye,
  Plus,
  X,
} from "lucide-react";

import API from "../api/axios";
import DashboardLayout from "../layouts/DashboardLayout";

function Projects() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const canCreateProject =
    user.role === "Admin" || user.role === "Project Manager";

  const [projects, setProjects] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [organizationId, setOrganizationId] = useState("");

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    start_date: "",
    deadline: "",
    project_manager_id: "",
    member_ids: "",
  });

  useEffect(() => {
    initializeProjects();
  }, []);

  // Fetch Organizations
  const initializeProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/authservice/organizations/"
      );

      const orgs = response.data || [];

      setOrganizations(orgs);

      if (orgs.length > 0) {
        const firstOrganizationId = String(orgs[0].id);

        setOrganizationId(firstOrganizationId);

        await loadProjects(firstOrganizationId);
      } else {
        setProjects([]);
        setOrganizationId("");
      }
    } catch (err) {
      console.error("Organization error:", err.response?.data || err);

      setError(
        err.response?.data?.detail ||
          "Unable to load organizations."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch Projects for Selected Organization
  const loadProjects = async (selectedOrgId) => {
    if (!selectedOrgId) {
      setProjects([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        "/projectservice/projects/",
        {
          params: {
            organization_id: Number(selectedOrgId),
          },
        }
      );

      setProjects(
        Array.isArray(response.data)
          ? response.data
          : response.data.projects || []
      );
    } catch (err) {
      console.error("Projects error:", err.response?.data || err);

      setProjects([]);

      setError(
        err.response?.data?.detail ||
          "Unable to load projects."
      );
    } finally {
      setLoading(false);
    }
  };

  // Refresh Organizations and Projects
  const fetchProjects = async () => {
    await initializeProjects();
  };

  // Handle Organization Selection
  const handleOrganizationChange = async (e) => {
    const selectedId = e.target.value;

    setOrganizationId(selectedId);
    setSuccess("");
    setError("");

    await loadProjects(selectedId);
  };

  // Handle Form Input
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Create Project
  const handleCreateProject = async (e) => {
    e.preventDefault();

    if (!canCreateProject) {
      setError("You are not allowed to create projects.");
      return;
    }

    if (!organizationId) {
      setError("Please select an organization.");
      return;
    }

    if (
      formData.start_date &&
      formData.deadline < formData.start_date
    ) {
      setError("Deadline cannot be earlier than start date.");
      return;
    }

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      const memberIds = formData.member_ids
        .split(",")
        .map((id) => Number(id.trim()))
        .filter((id) => Number.isInteger(id) && id > 0);

      const payload = {
        organization_id: Number(organizationId),
        name: formData.name,
        description: formData.description,
        start_date: formData.start_date,
        deadline: formData.deadline,
        project_manager_id: Number(formData.project_manager_id),
        member_ids: memberIds,
      };

      const response = await API.post(
        "/projectservice/projects/",
        payload
      );

      setSuccess("Project created successfully!");

      setFormData({
        name: "",
        description: "",
        start_date: "",
        deadline: "",
        project_manager_id: "",
        member_ids: "",
      });

      setShowForm(false);

      await loadProjects(organizationId);

      console.log("Created Project:", response.data);
    } catch (err) {
      console.error("Create project error:", err.response?.data || err);

      setError(
        err.response?.data?.detail ||
          "Unable to create project. Please check the details."
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              All Projects
            </h1>

            <p className="text-slate-500 mt-1">
              View and manage your organization projects.
            </p>
          </div>

          <div className="flex gap-3">

            {canCreateProject && (
              <button
                onClick={() => {
                  setShowForm(!showForm);
                  setError("");
                  setSuccess("");
                }}
                className="flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
              >
                {showForm ? <X size={18} /> : <Plus size={18} />}

                {showForm ? "Close Form" : "Create Project"}
              </button>
            )}

            <button
              onClick={fetchProjects}
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-slate-700 text-white px-5 py-3 rounded-lg hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw size={18} />
              Refresh
            </button>

          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg">
            {success}
          </div>
        )}

        {/* Create Project Form */}
        {showForm && canCreateProject && (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">

            <h2 className="text-xl font-bold text-slate-800 mb-5">
              Create New Project
            </h2>

            <form
              onSubmit={handleCreateProject}
              className="space-y-5"
            >

              {/* Organization Dropdown */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Organization ID
                </label>

                <select
                  value={organizationId}
                  onChange={handleOrganizationChange}
                  required
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="">
                    Select Organization
                  </option>

                  {organizations.map((org) => (
                    <option
                      key={org.id}
                      value={org.id}
                    >
                      {org.name} (ID: {org.id})
                    </option>
                  ))}
                </select>

                <p className="text-xs text-slate-500 mt-2">
                  Select the organization for this project.
                </p>
              </div>

              {/* Project Name */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Project Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter project name"
                  required
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter project description"
                  rows="3"
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Start Date
                  </label>

                  <input
                    type="date"
                    name="start_date"
                    value={formData.start_date}
                    onChange={handleChange}
                    required
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Deadline
                  </label>

                  <input
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    min={formData.start_date || undefined}
                    required
                    className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

              </div>

              {/* Project Manager ID */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Project Manager ID
                </label>

                <input
                  type="number"
                  name="project_manager_id"
                  value={formData.project_manager_id}
                  onChange={handleChange}
                  placeholder="Enter Project Manager User ID"
                  min="1"
                  required
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              {/* Team Member IDs */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Team Member IDs
                </label>

                <input
                  type="text"
                  name="member_ids"
                  value={formData.member_ids}
                  onChange={handleChange}
                  placeholder="Example: 3, 4, 5"
                  className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                />

                <p className="text-xs text-slate-500 mt-2">
                  Enter multiple Team Member IDs separated by commas.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-3">

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating || !organizationId}
                  className="px-6 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create Project"}
                </button>

              </div>

            </form>
          </div>
        )}

        {/* Project Count */}
        <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm flex items-center gap-4">

          <div className="bg-blue-100 text-blue-600 p-4 rounded-xl">
            <FolderKanban size={26} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Total Projects
            </p>

            <h2 className="text-2xl font-bold text-slate-800">
              {projects.length}
            </h2>
          </div>

        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-xl p-10 text-center">
            <p className="text-slate-500">
              Loading projects...
            </p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && projects.length === 0 && (
          <div className="bg-white rounded-xl p-12 text-center shadow-sm">

            <FolderKanban
              size={45}
              className="mx-auto text-slate-300 mb-4"
            />

            <h3 className="text-lg font-semibold text-slate-700">
              No Projects Found
            </h3>

            <p className="text-slate-500 mt-2">
              There are no projects in this organization yet.
            </p>

          </div>
        )}

        {/* Projects List */}
        {!loading && !error && projects.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {projects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition"
              >

                <div className="flex items-start justify-between gap-3">

                  <div className="flex items-center gap-3">

                    <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
                      <FolderKanban size={24} />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        {project.name}
                      </h3>

                      <p className="text-sm text-slate-500">
                        Project ID: {project.id}
                      </p>
                    </div>

                  </div>

                  <span className="text-xs font-semibold bg-green-100 text-green-700 px-3 py-1 rounded-full">
                    {project.status}
                  </span>

                </div>

                <p className="text-sm text-slate-600 mt-5">
                  {project.description || "No description available."}
                </p>

                <div className="border-t border-slate-100 mt-5 pt-5 grid grid-cols-2 gap-4">

                  <div className="flex items-center gap-2">
                    <CalendarDays size={18} className="text-blue-500" />

                    <div>
                      <p className="text-xs text-slate-400">
                        Start Date
                      </p>

                      <p className="text-sm font-medium text-slate-700">
                        {project.start_date || "Not set"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <CalendarDays size={18} className="text-orange-500" />

                    <div>
                      <p className="text-xs text-slate-400">
                        Deadline
                      </p>

                      <p className="text-sm font-medium text-slate-700">
                        {project.deadline || "Not set"}
                      </p>
                    </div>
                  </div>

                </div>

                <div className="border-t border-slate-100 mt-5 pt-4 flex items-center justify-between">

                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <User size={17} />
                    Manager ID: {project.project_manager_id}
                  </div>

                  <button
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-100 font-medium text-sm"
                  >
                    <Eye size={17} />
                    View Details
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>
    </DashboardLayout>
  );
}

export default Projects;
