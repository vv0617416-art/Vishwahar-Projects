import { useEffect, useState } from "react";
import API from "../api/axios";

function Organizations() {
  const [organizations, setOrganizations] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchOrganizations = async () => {
    try {
      const response = await API.get("/authservice/organizations/");
      setOrganizations(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load organizations"
      );
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await API.post("/authservice/organizations/", {
        name,
        description,
      });

      setName("");
      setDescription("");
      setSuccess("Organization created successfully!");

      fetchOrganizations();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to create organization"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-800">
          Organizations
        </h1>

        <p className="mb-6 text-gray-500">
          Create and manage your organizations.
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {success}
          </div>
        )}

        <div className="mb-8 rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 text-xl font-semibold">
            Create New Organization
          </h2>

          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="mb-1 block font-medium">
                Organization Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter organization name"
                required
                className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block font-medium">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter organization description"
                rows="3"
                className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Organization"}
            </button>
          </form>
        </div>

        <div className="rounded-xl bg-white p-6 shadow">
          <h2 className="mb-4 text-xl font-semibold">
            Organization List
          </h2>

          {organizations.length === 0 ? (
            <p className="text-gray-500">
              No organizations found.
            </p>
          ) : (
            <div className="space-y-3">
              {organizations.map((org) => (
                <div
                  key={org.id}
                  className="rounded-lg border p-4"
                >
                  <h3 className="text-lg font-semibold text-gray-800">
                    {org.name}
                  </h3>

                  <p className="mt-1 text-gray-600">
                    {org.description || "No description"}
                  </p>

                  <p className="mt-2 text-sm text-gray-400">
                    Organization ID: {org.id}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Organizations;