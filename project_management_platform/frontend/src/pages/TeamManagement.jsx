import { useEffect, useState } from "react";
import API from "../api/axios";
import DashboardLayout from "../layouts/DashboardLayout";

function TeamManagement() {
  const [organizations, setOrganizations] = useState([]);
  const [organizationId, setOrganizationId] = useState("");
  const [members, setMembers] = useState([]);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Team Member");

  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchOrganizations();
  }, []);

  useEffect(() => {
    if (organizationId) {
      fetchMembers(organizationId);
    }
  }, [organizationId]);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const response = await API.get("/authservice/organizations/");

      setOrganizations(response.data);

      if (response.data.length > 0) {
        setOrganizationId(String(response.data[0].id));
      }
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load organizations"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async (orgId) => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get(
        `/authservice/organizations/${orgId}/members`
      );

      setMembers(response.data);
    } catch (err) {
      setMembers([]);
      setError(
        err.response?.data?.detail || "Failed to load team members"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();

    if (!organizationId) {
      setError("Please select an organization");
      return;
    }

    try {
      setAdding(true);
      setError("");
      setSuccess("");

      await API.post(
        `/authservice/organizations/${organizationId}/members`,
        {
          email: email,
          role: role,
        }
      );

      setEmail("");
      setRole("Team Member");

      setSuccess("Team member added successfully!");

      fetchMembers(organizationId);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to add team member"
      );
    } finally {
      setAdding(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Team Management
          </h1>

          <p className="text-gray-500 mt-1">
            Manage your organization team members.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Select Organization
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Choose an organization to manage its members.
              </p>
            </div>

            <button
              onClick={fetchOrganizations}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium"
            >
              Refresh
            </button>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Organization
            </label>

            <select
              value={organizationId}
              onChange={(e) => setOrganizationId(e.target.value)}
              className="w-full md:w-96 border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Organization</option>

              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name} (ID: {org.id})
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 text-green-700 p-3 rounded-lg">
            {success}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Team Members
          </h2>

          <p className="text-sm text-gray-500 mb-4">
            Organization ID: {organizationId || "-"}
          </p>

          <div className="text-3xl font-bold text-blue-600 mb-5">
            {members.length}
          </div>

          {loading ? (
            <p className="text-gray-500">Loading members...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="p-3 text-sm font-semibold">
                      User ID
                    </th>

                    <th className="p-3 text-sm font-semibold">
                      Organization ID
                    </th>

                    <th className="p-3 text-sm font-semibold">
                      Role
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {members.length > 0 ? (
                    members.map((member) => (
                      <tr
                        key={member.user_id}
                        className="border-b hover:bg-gray-50"
                      >
                        <td className="p-3">
                          User {member.user_id}
                        </td>

                        <td className="p-3">
                          {member.organization_id}
                        </td>

                        <td className="p-3">
                          {member.role}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="3"
                        className="p-4 text-center text-gray-500"
                      >
                        No team members found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-5">
            Add Team Member
          </h2>

          <form onSubmit={handleAddMember} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter registered user email"
                required
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>

              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Project Manager">
                  Project Manager
                </option>

                <option value="Team Member">
                  Team Member
                </option>
              </select>
            </div>

            <button
              type="submit"
              disabled={adding || !organizationId}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50"
            >
              {adding ? "Adding..." : "Add Member"}
            </button>
          </form>

          <p className="text-sm text-gray-500 mt-4">
            The user must register an account before being added to the
            organization.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default TeamManagement;