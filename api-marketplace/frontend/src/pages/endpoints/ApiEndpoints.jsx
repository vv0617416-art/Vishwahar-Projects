import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function ApiEndpoints() {
  const { versionId } = useParams();

  const [endpoints, setEndpoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingEndpoint, setEditingEndpoint] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const [formData, setFormData] = useState({
    method: "GET",
    path: "",
    description: "",
    requires_auth: true,
  });

  useEffect(() => {
    fetchEndpoints();
  }, [versionId]);

  const getConfig = () => {
    const token = localStorage.getItem("access_token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const fetchEndpoints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/api-versions/${versionId}/endpoints/`,
        getConfig()
      );

      setEndpoints(response.data);
    } catch (error) {
      console.error("Endpoints error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load API endpoints"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setFormData({
      method: "GET",
      path: "",
      description: "",
      requires_auth: true,
    });

    setEditingEndpoint(null);
    setShowForm(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setError("");
      setSuccess("");

      if (editingEndpoint) {
        setActionLoading(`update-${editingEndpoint.id}`);

        await api.put(
          `/api-versions/${versionId}/endpoints/${editingEndpoint.id}`,
          {
            method: formData.method,
            path: formData.path,
            description: formData.description,
            requires_auth: formData.requires_auth,
          },
          getConfig()
        );

        setSuccess("Endpoint updated successfully.");
      } else {
        setActionLoading("create");

        await api.post(
          `/api-versions/${versionId}/endpoints/`,
          {
            method: formData.method,
            path: formData.path,
            description: formData.description,
            requires_auth: formData.requires_auth,
          },
          getConfig()
        );

        setSuccess("Endpoint created successfully.");
      }

      resetForm();
      await fetchEndpoints();
    } catch (error) {
      console.error(
        editingEndpoint
          ? "Update endpoint error:"
          : "Create endpoint error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          (editingEndpoint
            ? "Failed to update endpoint"
            : "Failed to create endpoint")
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleEdit = async (endpointId) => {
    try {
      setError("");
      setSuccess("");
      setActionLoading(`get-${endpointId}`);

      const response = await api.get(
        `/api-versions/${versionId}/endpoints/${endpointId}`,
        getConfig()
      );

      const endpoint = response.data;

      setEditingEndpoint(endpoint);

      setFormData({
        method: endpoint.method || "GET",
        path: endpoint.path || "",
        description: endpoint.description || "",
        requires_auth:
          endpoint.requires_auth !== undefined
            ? endpoint.requires_auth
            : true,
      });

      setShowForm(true);
    } catch (error) {
      console.error("Get endpoint error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load endpoint details"
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (endpointId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this endpoint?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setActionLoading(`delete-${endpointId}`);

      await api.delete(
        `/api-versions/${versionId}/endpoints/${endpointId}`,
        getConfig()
      );

      setSuccess("Endpoint deleted successfully.");

      await fetchEndpoints();
    } catch (error) {
      console.error("Delete endpoint error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to delete endpoint"
      );
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[400px] items-center justify-center">
          <p className="text-slate-500">
            Loading endpoints...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            API Endpoints
          </h1>

          <p className="mt-2 text-slate-500">
            Manage endpoints for this API version.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setSuccess("");

            if (showForm) {
              resetForm();
            } else {
              setEditingEndpoint(null);
              setFormData({
                method: "GET",
                path: "",
                description: "",
                requires_auth: true,
              });
              setShowForm(true);
            }
          }}
          className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          {showForm ? "Cancel" : "+ Add Endpoint"}
        </button>
      </div>

      {/* Success */}
      {success && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
          {success}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Create / Update Form */}
      {showForm && (
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-900">
              {editingEndpoint
                ? "Update Endpoint"
                : "Create Endpoint"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {editingEndpoint
                ? "Update the endpoint details."
                : "Add a new endpoint to this API version."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Method */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  HTTP Method
                </label>

                <select
                  name="method"
                  value={formData.method}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="PATCH">PATCH</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </div>

              {/* Path */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Endpoint Path
                </label>

                <input
                  type="text"
                  name="path"
                  value={formData.path}
                  onChange={handleChange}
                  placeholder="/users"
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Description */}
            <div className="mt-5">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                placeholder="Describe what this endpoint does"
                className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Authentication */}
            <div className="mt-5 flex items-center gap-3">
              <input
                type="checkbox"
                name="requires_auth"
                checked={formData.requires_auth}
                onChange={handleChange}
                className="h-4 w-4 rounded border-slate-300"
              />

              <label className="text-sm font-medium text-slate-700">
                Authentication required
              </label>
            </div>

            {/* Submit */}
            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={actionLoading !== null}
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {editingEndpoint
                  ? actionLoading ===
                    `update-${editingEndpoint.id}`
                    ? "Updating..."
                    : "Update Endpoint"
                  : actionLoading === "create"
                  ? "Creating..."
                  : "Create Endpoint"}
              </button>

              {editingEndpoint && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Endpoint List */}
      {endpoints.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <div className="text-4xl">↗</div>

          <h2 className="mt-4 text-xl font-bold text-slate-900">
            No Endpoints Found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Add your first endpoint to this API version.
          </p>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Add Endpoint
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {endpoints.map((endpoint) => (
            <div
              key={endpoint.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                <div className="flex-1">
                  {/* Method + Path */}
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                        endpoint.method === "GET"
                          ? "bg-green-100 text-green-700"
                          : endpoint.method === "POST"
                          ? "bg-blue-100 text-blue-700"
                          : endpoint.method === "PUT"
                          ? "bg-yellow-100 text-yellow-700"
                          : endpoint.method === "DELETE"
                          ? "bg-red-100 text-red-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {endpoint.method}
                    </span>

                    <code className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-800">
                      {endpoint.path}
                    </code>
                  </div>

                  {/* Description */}
                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    {endpoint.description ||
                      "No description available."}
                  </p>

                  {/* Authentication */}
                  <div className="mt-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        endpoint.requires_auth
                          ? "bg-purple-100 text-purple-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {endpoint.requires_auth
                        ? "Authentication Required"
                        : "Public Endpoint"}
                    </span>
                  </div>

                  {/* Endpoint ID */}
                  <p className="mt-4 text-xs text-slate-400">
                    Endpoint ID: #{endpoint.id}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 md:w-32">
                  <button
                    type="button"
                    onClick={() =>
                      handleEdit(endpoint.id)
                    }
                    disabled={
                      actionLoading ===
                      `get-${endpoint.id}`
                    }
                    className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading ===
                    `get-${endpoint.id}`
                      ? "Loading..."
                      : "Edit"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleDelete(endpoint.id)
                    }
                    disabled={
                      actionLoading ===
                      `delete-${endpoint.id}`
                    }
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading ===
                    `delete-${endpoint.id}`
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default ApiEndpoints;