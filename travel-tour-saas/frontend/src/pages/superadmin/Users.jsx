import { useEffect, useState } from "react";
import api from "../../services/api";

function Users() {
  const [users, setUsers] = useState([]);
  const [organizations, setOrganizations] = useState([]);

  const [organizationId, setOrganizationId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadUsers = async () => {
    try {
      setError("");

      const response = await api.get("/users/");
      setUsers(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load users"
      );
    }
  };

  const loadOrganizations = async () => {
    try {
      const response = await api.get("/organizations/");
      setOrganizations(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load organizations"
      );
    }
  };

  useEffect(() => {
    loadUsers();
    loadOrganizations();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      await api.post("/users/", {
        organization_id: Number(organizationId),
        full_name: fullName,
        email: email,
        password: password,
        role: "agency_admin",
      });

      setOrganizationId("");
      setFullName("");
      setEmail("");
      setPassword("");

      setSuccess(
        "Agency Admin created successfully."
      );

      await loadUsers();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to create Agency Admin"
      );
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800">
        Users
      </h1>

      <p className="text-gray-500 mt-1">
        Manage users and agency administrators.
      </p>

      {/* Create Agency Admin */}
      <div className="bg-white rounded-xl shadow p-6 mt-6">
        <h2 className="text-lg font-semibold mb-4">
          Create Agency Admin
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">
            {success}
          </div>
        )}

        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {/* Organization */}
          <select
            value={organizationId}
            onChange={(e) =>
              setOrganizationId(e.target.value)
            }
            required
            className="border rounded-lg px-4 py-2"
          >
            <option value="">
              Select Organization
            </option>

            {organizations.map((organization) => (
              <option
                key={organization.id}
                value={organization.id}
              >
                {organization.name}
              </option>
            ))}
          </select>

          {/* Full Name */}
          <input
            type="text"
            value={fullName}
            onChange={(e) =>
              setFullName(e.target.value)
            }
            required
            placeholder="Full name"
            className="border rounded-lg px-4 py-2"
          />

          {/* Email */}
          <input
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
            placeholder="Email"
            className="border rounded-lg px-4 py-2"
          />

          {/* Password */}
          <input
            type="password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            required
            placeholder="Password"
            className="border rounded-lg px-4 py-2"
          />

          {/* Role */}
          <input
            type="text"
            value="agency_admin"
            readOnly
            className="border rounded-lg px-4 py-2 bg-gray-100"
          />

          {/* Create Button */}
          <div className="md:col-span-2">
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Create Agency Admin
            </button>
          </div>
        </form>
      </div>

      {/* Users List */}
      <div className="bg-white rounded-xl shadow mt-6 overflow-hidden">
        <div className="p-6">
          <h2 className="text-lg font-semibold">
            Users
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="text-left px-6 py-3">
                  ID
                </th>

                <th className="text-left px-6 py-3">
                  Name
                </th>

                <th className="text-left px-6 py-3">
                  Email
                </th>

                <th className="text-left px-6 py-3">
                  Role
                </th>

                <th className="text-left px-6 py-3">
                  Organization
                </th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-t"
                >
                  <td className="px-6 py-3">
                    {user.id}
                  </td>

                  <td className="px-6 py-3">
                    {user.full_name}
                  </td>

                  <td className="px-6 py-3">
                    {user.email}
                  </td>

                  <td className="px-6 py-3 capitalize">
                    {user.role?.replace("_", " ")}
                  </td>

                  <td className="px-6 py-3">
                    {user.organization_id || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {users.length === 0 && (
          <div className="p-6 text-gray-500">
            No users found.
          </div>
        )}
      </div>
    </div>
  );
}

export default Users;