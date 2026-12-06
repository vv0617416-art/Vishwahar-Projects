import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import api from "../../services/api";

function AgencyUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm();

  const fetchUsers = async () => {
    try {
      const response = await api.get("/users/");
      setUsers(response.data);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail || "Failed to load users"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const onSubmit = async (data) => {
    try {
      setError("");
      setSuccess("");

      const payload = {
        organization_id: Number(data.organization_id),
        full_name: data.full_name,
        email: data.email,
        password: data.password,
        role: data.role,
      };

      await api.post("/users/", payload);

      setSuccess("User created successfully.");
      reset();

      await fetchUsers();
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail || "Failed to create user"
      );
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Users
        </h1>

        <p className="text-gray-600 mt-2">
          Manage users in your organization.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="bg-green-100 text-green-700 px-4 py-3 rounded-lg mb-6">
          {success}
        </div>
      )}

      {/* Create User */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">
          Create User
        </h2>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Organization ID */}
          <div className="mb-5">
            <label className="block text-gray-700 mb-2">
              Organization ID
            </label>

            <input
              type="number"
              placeholder="Enter organization ID"
              {...register("organization_id", {
                required: true,
              })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Full Name */}
          <div className="mb-5">
            <label className="block text-gray-700 mb-2">
              Full Name
            </label>

            <input
              type="text"
              placeholder="Enter full name"
              {...register("full_name", {
                required: true,
              })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Email */}
          <div className="mb-5">
            <label className="block text-gray-700 mb-2">
              Email
            </label>

            <input
              type="email"
              placeholder="Enter email"
              {...register("email", {
                required: true,
              })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Password */}
          <div className="mb-5">
            <label className="block text-gray-700 mb-2">
              Password
            </label>

            <input
              type="password"
              placeholder="Enter password"
              {...register("password", {
                required: true,
              })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Role */}
          <div className="mb-6">
            <label className="block text-gray-700 mb-2">
              Role
            </label>

            <select
              {...register("role", {
                required: true,
              })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              defaultValue=""
            >
              <option value="" disabled>
                Select Role
              </option>
              <option value="agency_admin">
                Agency Admin
              </option>
              <option value="travel_agent">
                Travel Agent
              </option>
              <option value="customer">
                Customer
              </option>
              <option value="vendor">
                Vendor
              </option>
            </select>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {isSubmitting ? "Creating..." : "Create User"}
          </button>
        </form>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-600">
            Loading users...
          </p>
        </div>
      ) : (
        /* User List */
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-800">
              Organization Users
            </h2>
          </div>

          {users.length === 0 ? (
            <div className="p-6">
              <p className="text-gray-500">
                No users found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                      ID
                    </th>

                    <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                      Full Name
                    </th>

                    <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                      Email
                    </th>

                    <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                      Role
                    </th>

                    <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                      Organization ID
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="py-4 px-6">
                        {user.id}
                      </td>

                      <td className="py-4 px-6">
                        {user.full_name}
                      </td>

                      <td className="py-4 px-6">
                        {user.email}
                      </td>

                      <td className="py-4 px-6">
                        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm">
                          {user.role}
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        {user.organization_id ?? "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AgencyUsers;