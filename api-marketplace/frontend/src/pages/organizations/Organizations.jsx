import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function Organizations() {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
  });

  const token = localStorage.getItem("access_token");

  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const loadOrganizations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/organizations/",
        getConfig()
      );

      setOrganizations(response.data || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load organizations"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrganizations();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError("Organization name is required");
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.post(
        "/organizations/",
        {
          name: formData.name.trim(),
        },
        getConfig()
      );

      setSuccess("Organization created successfully");

      setFormData({
        name: "",
      });

      setShowForm(false);

      await loadOrganizations();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to create organization"
      );
    }
  };

  const handleDelete = async (organizationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this organization?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.delete(
        `/organizations/${organizationId}`,
        getConfig()
      );

      setSuccess("Organization deleted successfully");

      await loadOrganizations();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to delete organization"
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Organizations
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your organizations
            </p>
          </div>

          <button
            onClick={() => {
              setShowForm(!showForm);
              setError("");
              setSuccess("");
            }}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            {showForm
              ? "Close"
              : "+ Create Organization"}
          </button>
        </div>

        {/* Success */}
        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Create Form */}
        {showForm && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-semibold text-slate-900">
              Create Organization
            </h2>

            <form
              onSubmit={handleCreate}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Organization Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter organization name"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Create Organization
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormData({ name: "" });
                    setError("");
                  }}
                  className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Summary */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">
              Total Organizations
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {organizations.length}
            </p>
          </div>
        </div>

        {/* Organizations List */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-lg font-semibold text-slate-900">
              Organization List
            </h2>
          </div>

          {loading ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              Loading organizations...
            </div>
          ) : organizations.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm text-slate-500">
                No organizations found.
              </p>

              <button
                onClick={() => setShowForm(true)}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Create Organization
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-left">
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      ID
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Organization Name
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Owner ID
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Created At
                    </th>

                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {organizations.map((organization) => (
                    <tr
                      key={organization.id}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">
                        #{organization.id}
                      </td>

                      <td className="px-6 py-4 text-sm font-medium text-slate-800">
                        {organization.name}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {organization.owner_id ?? "-"}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {organization.created_at
                          ? new Date(
                              organization.created_at
                            ).toLocaleDateString()
                          : "-"}
                      </td>

                      <td className="px-6 py-4">
                        <button
                          onClick={() =>
                            handleDelete(
                              organization.id
                            )
                          }
                          className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                        >
                          Delete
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
    </DashboardLayout>
  );
}

export default Organizations;