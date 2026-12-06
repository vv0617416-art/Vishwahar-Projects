import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function ApiVersions() {
  const { apiId } = useParams();
  const navigate = useNavigate();

  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingVersion, setEditingVersion] = useState(null);

  const [formData, setFormData] = useState({
    version: "",
    base_url: "",
  });

  useEffect(() => {
    fetchVersions();
  }, [apiId]);

  const getConfig = () => {
    const token = localStorage.getItem("access_token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const fetchVersions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/apis/${apiId}/versions/`,
        getConfig()
      );

      const fetchedVersions = response.data || [];

      setVersions(fetchedVersions);

      // Automatically use existing version's Base URL
      // when at least one version already exists.
      if (fetchedVersions.length > 0) {
        const existingBaseUrl =
          fetchedVersions.find(
            (version) => version.base_url
          )?.base_url || "";

        if (existingBaseUrl && !editingVersion) {
          setFormData((previous) => ({
            ...previous,
            base_url: existingBaseUrl,
          }));
        }
      }
    } catch (error) {
      console.error("Versions error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load API versions"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    const existingBaseUrl =
      versions.find(
        (version) => version.base_url
      )?.base_url || "";

    setFormData({
      version: "",
      base_url: existingBaseUrl,
    });

    setEditingVersion(null);
    setShowCreateForm(false);
  };

  const openCreateForm = () => {
    setError("");
    setSuccess("");
    setEditingVersion(null);

    // If an existing version has a Base URL,
    // automatically use it.
    const existingBaseUrl =
      versions.find(
        (version) => version.base_url
      )?.base_url || "";

    setFormData({
      version: "",
      base_url: existingBaseUrl,
    });

    setShowCreateForm(true);
  };

  const handleCreate = async (event) => {
    event.preventDefault();

    try {
      setError("");
      setSuccess("");
      setActionLoading("create");

      await api.post(
        `/apis/${apiId}/versions/`,
        {
          version: formData.version,
          base_url: formData.base_url,
        },
        getConfig()
      );

      setSuccess(
        "API version created successfully."
      );

      resetForm();
      await fetchVersions();
    } catch (error) {
      console.error(
        "Create version error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to create API version"
      );
    } finally {
      setActionLoading(null);
    }
  };

  const startEdit = (version) => {
    setError("");
    setSuccess("");

    setEditingVersion(version);
    setShowCreateForm(false);

    setFormData({
      version: version.version || "",
      base_url: version.base_url || "",
    });
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!editingVersion) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setActionLoading(
        `update-${editingVersion.id}`
      );

      await api.put(
        `/apis/${apiId}/versions/${editingVersion.id}`,
        {
          version: formData.version,
          base_url: formData.base_url,
        },
        getConfig()
      );

      setSuccess(
        "API version updated successfully."
      );

      resetForm();
      await fetchVersions();
    } catch (error) {
      console.error(
        "Update version error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to update API version"
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleStatusAction = async (
    version,
    action
  ) => {
    const actionName =
      action === "deprecate"
        ? "deprecate"
        : "retire";

    const actionText =
      action === "deprecate"
        ? "deprecate"
        : "retire";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionText} version ${version.version}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setActionLoading(
        `${actionName}-${version.id}`
      );

      await api.post(
        `/apis/${apiId}/versions/${version.id}/${action}`,
        {},
        getConfig()
      );

      setSuccess(
        `API version ${actionText}d successfully.`
      );

      await fetchVersions();
    } catch (error) {
      console.error(
        `${actionName} version error:`,
        error
      );

      setError(
        error.response?.data?.detail ||
          `Failed to ${actionText} API version`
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
            Loading versions...
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>

      {/* ================= HEADER ================= */}

      <div className="mb-8">

        <button
          onClick={() =>
            navigate(`/apis/${apiId}`)
          }
          className="mb-4 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← Back to API
        </button>

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

          <div>

            <h1 className="text-3xl font-bold text-slate-900">
              API Versions
            </h1>

            <p className="mt-2 text-slate-500">
              Manage versions of this API.
            </p>

          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            + Create Version
          </button>

        </div>

      </div>

      {/* ================= SUCCESS ================= */}

      {success && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-700">
            {success}
          </p>
        </div>
      )}

      {/* ================= ERROR ================= */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      )}

      {/* ================= CREATE / UPDATE FORM ================= */}

      {(showCreateForm || editingVersion) && (

        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center justify-between">

            <div>

              <h2 className="text-xl font-bold text-slate-900">
                {editingVersion
                  ? "Update API Version"
                  : "Create API Version"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {editingVersion
                  ? "Update version details."
                  : "Add a new version for this API."}
              </p>

            </div>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

          </div>

          <form
            onSubmit={
              editingVersion
                ? handleUpdate
                : handleCreate
            }
            className="grid gap-5 md:grid-cols-2"
          >

            {/* ================= VERSION ================= */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Version
              </label>

              <input
                type="text"
                name="version"
                value={formData.version}
                onChange={handleInputChange}
                placeholder="v1"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {/* ================= BASE URL ================= */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Base URL
              </label>

              <input
                type="url"
                name="base_url"
                value={formData.base_url}
                onChange={handleInputChange}
                placeholder="https://httpbin.org"
                required
                readOnly={
                  !editingVersion &&
                  versions.length > 0
                }
                className={`w-full rounded-lg border px-4 py-3 text-sm outline-none transition ${
                  !editingVersion &&
                  versions.length > 0
                    ? "cursor-not-allowed border-slate-300 bg-slate-100 text-slate-600"
                    : "border-slate-300 bg-white text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                }`}
              />

              {versions.length > 0 &&
              !editingVersion ? (
                <p className="mt-2 text-xs text-slate-500">
                  Base URL is automatically taken
                  from the existing API version.
                </p>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  Enter the provider API Base URL.
                  Example: https://httpbin.org
                </p>
              )}

            </div>

            {/* ================= SUBMIT ================= */}

            <div className="md:col-span-2">

              <button
                type="submit"
                disabled={
                  actionLoading !== null ||
                  !formData.version.trim() ||
                  !formData.base_url.trim()
                }
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {editingVersion
                  ? actionLoading ===
                    `update-${editingVersion.id}`
                    ? "Updating..."
                    : "Update Version"
                  : actionLoading === "create"
                    ? "Creating..."
                    : "Create Version"}

              </button>

            </div>

          </form>

        </div>
      )}

      {/* ================= VERSIONS ================= */}

      {versions.length === 0 ? (

        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">

          <p className="text-slate-500">
            No API versions found.
          </p>

          <button
            type="button"
            onClick={openCreateForm}
            className="mt-4 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Create First Version
          </button>

        </div>

      ) : (

        <div className="grid gap-5 md:grid-cols-2">

          {versions.map((version) => (

            <div
              key={version.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >

              {/* ================= VERSION HEADER ================= */}

              <div className="flex items-center justify-between gap-4">

                <h2 className="text-xl font-bold text-slate-900">
                  {version.version}
                </h2>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    version.status === "ACTIVE"
                      ? "bg-green-100 text-green-700"
                      : version.status === "DEPRECATED"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                  }`}
                >
                  {version.status}
                </span>

              </div>

              {/* ================= VERSION INFORMATION ================= */}

              <div className="mt-6 space-y-4">

                <div>

                  <p className="text-sm text-slate-500">
                    Version ID
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    #{version.id}
                  </p>

                </div>

                <div>

                  <p className="text-sm text-slate-500">
                    Base URL
                  </p>

                  <p className="mt-2 break-all rounded-lg bg-slate-50 px-3 py-2 font-mono text-sm text-slate-700">
                    {version.base_url}
                  </p>

                </div>

                <div>

                  <p className="text-sm text-slate-500">
                    Created
                  </p>

                  <p className="mt-1 text-sm text-slate-700">
                    {version.created_at
                      ? new Date(
                          version.created_at
                        ).toLocaleString()
                      : "-"}
                  </p>

                </div>

              </div>

              {/* ================= ACTIONS ================= */}

              <div className="mt-6 border-t border-slate-100 pt-5">

                <div className="flex flex-col gap-2">

                  {/* Manage Endpoints */}

                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/api-versions/${version.id}/endpoints`
                      )
                    }
                    className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Manage Endpoints
                  </button>

                  {/* API Plans */}

                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/apis/${apiId}/plans`
                      )
                    }
                    className="w-full rounded-lg border border-blue-300 bg-white px-4 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
                  >
                    ◇ API Plans
                  </button>

                  {/* Edit */}

                  {version.status === "ACTIVE" && (

                    <button
                      type="button"
                      onClick={() =>
                        startEdit(version)
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Edit Version
                    </button>

                  )}

                  {/* Deprecate */}

                  {version.status === "ACTIVE" && (

                    <button
                      type="button"
                      disabled={
                        actionLoading ===
                        `deprecate-${version.id}`
                      }
                      onClick={() =>
                        handleStatusAction(
                          version,
                          "deprecate"
                        )
                      }
                      className="w-full rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm font-semibold text-yellow-700 transition hover:bg-yellow-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {actionLoading ===
                      `deprecate-${version.id}`
                        ? "Deprecating..."
                        : "Deprecate Version"}
                    </button>

                  )}

                  {/* Retire */}

                  {version.status === "DEPRECATED" && (

                    <button
                      type="button"
                      disabled={
                        actionLoading ===
                        `retire-${version.id}`
                      }
                      onClick={() =>
                        handleStatusAction(
                          version,
                          "retire"
                        )
                      }
                      className="w-full rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {actionLoading ===
                      `retire-${version.id}`
                        ? "Retiring..."
                        : "Retire Version"}
                    </button>

                  )}

                </div>

              </div>

            </div>

          ))}

        </div>

      )}

    </DashboardLayout>
  );
}

export default ApiVersions;