import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [actionLoading, setActionLoading] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "developer",
    password: "",
  });

  const token = localStorage.getItem("access_token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  /* ============================================================
     FETCH USERS
  ============================================================ */

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/users/", {
        headers,
      });

      setUsers(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      console.error("Users error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load users"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  /* ============================================================
     FORM CHANGE
  ============================================================ */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /* ============================================================
     CREATE USER
  ============================================================ */

  const handleCreate = async (event) => {
    event.preventDefault();

    try {
      setError("");
      setSuccess("");
      setActionLoading("create");

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        role: formData.role,
        password: formData.password,
      };

      await api.post(
        "/users/",
        payload,
        {
          headers,
        }
      );

      setSuccess(
        "User created successfully."
      );

      resetForm();
      await fetchUsers();
    } catch (error) {
      console.error(
        "Create user error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to create user"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ============================================================
     GET SINGLE USER
  ============================================================ */

  const handleGetUser = async (userId) => {
    try {
      setError("");
      setSuccess("");
      setActionLoading(`get-${userId}`);

      const response = await api.get(
        `/users/${userId}`,
        {
          headers,
        }
      );

      const user = response.data;

      setEditingUser(user);

      setFormData({
        name: user.name || "",
        email: user.email || "",
        role: user.role || "developer",
        password: "",
      });

      setShowForm(true);
    } catch (error) {
      console.error(
        "Get user error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to load user details"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ============================================================
     UPDATE USER
  ============================================================ */

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!editingUser) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setActionLoading(
        `update-${editingUser.id}`
      );

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        role: formData.role,
      };

      if (formData.password.trim()) {
        payload.password =
          formData.password;
      }

      await api.put(
        `/users/${editingUser.id}`,
        payload,
        {
          headers,
        }
      );

      setSuccess(
        "User updated successfully."
      );

      resetForm();
      await fetchUsers();
    } catch (error) {
      console.error(
        "Update user error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to update user"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ============================================================
     DELETE USER
  ============================================================ */

  const handleDelete = async (userId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");
      setActionLoading(
        `delete-${userId}`
      );

      await api.delete(
        `/users/${userId}`,
        {
          headers,
        }
      );

      setSuccess(
        "User deleted successfully."
      );

      await fetchUsers();
    } catch (error) {
      console.error(
        "Delete user error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to delete user"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ============================================================
     FORM HELPERS
  ============================================================ */

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      role: "developer",
      password: "",
    });

    setEditingUser(null);
    setShowForm(false);
  };

  const openCreateForm = () => {
    setError("");
    setSuccess("");

    setEditingUser(null);

    setFormData({
      name: "",
      email: "",
      role: "developer",
      password: "",
    });

    setShowForm(true);
  };

  /* ============================================================
     ROLE STYLE
  ============================================================ */

  const getRoleClass = (role) => {
    switch (role) {
      case "platform_admin":
        return "bg-purple-100 text-purple-700";

      case "api_provider":
        return "bg-blue-100 text-blue-700";

      case "developer":
        return "bg-green-100 text-green-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  /* ============================================================
     LOADING
  ============================================================ */

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm text-slate-500">
              Loading users...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  /* ============================================================
     PAGE
  ============================================================ */

  return (
    <DashboardLayout>
      {/* HEADER */}

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            User Management
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Users
          </h1>

          <p className="mt-2 text-slate-500">
            Manage platform users and their roles.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={fetchUsers}
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Create User
          </button>
        </div>
      </div>

      {/* ERROR */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      )}

      {/* SUCCESS */}

      {success && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-700">
            {success}
          </p>
        </div>
      )}

      {/* SUMMARY */}

      <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">
            Total Users
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {users.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-purple-200 bg-purple-50 p-6">
          <p className="text-sm text-purple-700">
            Platform Admins
          </p>

          <h2 className="mt-3 text-3xl font-bold text-purple-800">
            {
              users.filter(
                (user) =>
                  user.role ===
                  "platform_admin"
              ).length
            }
          </h2>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6">
          <p className="text-sm text-blue-700">
            API Providers
          </p>

          <h2 className="mt-3 text-3xl font-bold text-blue-800">
            {
              users.filter(
                (user) =>
                  user.role ===
                  "api_provider"
              ).length
            }
          </h2>
        </div>

        <div className="rounded-2xl border border-green-200 bg-green-50 p-6">
          <p className="text-sm text-green-700">
            Developers
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-800">
            {
              users.filter(
                (user) =>
                  user.role ===
                  "developer"
              ).length
            }
          </h2>
        </div>
      </div>

      {/* CREATE / UPDATE FORM */}

      {showForm && (
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {editingUser
                  ? "Update User"
                  : "Create User"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {editingUser
                  ? `Update user #${editingUser.id}`
                  : "Create a new platform user."}
              </p>
            </div>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>

          <form
            onSubmit={
              editingUser
                ? handleUpdate
                : handleCreate
            }
            className="mt-6"
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* NAME */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter name"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* EMAIL */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Enter email"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* ROLE */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Role
                </label>

                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="developer">
                    Developer
                  </option>

                  <option value="api_provider">
                    API Provider
                  </option>

                  <option value="platform_admin">
                    Platform Admin
                  </option>
                </select>
              </div>

              {/* PASSWORD */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {editingUser
                    ? "New Password"
                    : "Password"}
                </label>

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required={!editingUser}
                  placeholder={
                    editingUser
                      ? "Leave blank to keep current password"
                      : "Enter password"
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={
                  actionLoading === "create" ||
                  actionLoading ===
                    `update-${editingUser?.id}`
                }
                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {actionLoading === "create"
                  ? "Creating..."
                  : actionLoading ===
                    `update-${editingUser?.id}`
                  ? "Updating..."
                  : editingUser
                  ? "Update User"
                  : "Create User"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* USERS TABLE */}

      {users.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            No Users Found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            No users are available.
          </p>

          <button
            type="button"
            onClick={openCreateForm}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Create User
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    ID
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Name
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Email
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Role
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Created
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-5 text-sm font-semibold text-slate-800">
                      #{user.id}
                    </td>

                    <td className="px-6 py-5 text-sm font-semibold text-slate-800">
                      {user.name || "-"}
                    </td>

                    <td className="px-6 py-5 text-sm text-slate-600">
                      {user.email || "-"}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getRoleClass(
                          user.role
                        )}`}
                      >
                        {user.role
                          ?.replace(
                            "_",
                            " "
                          )
                          .toUpperCase() ||
                          "-"}
                      </span>
                    </td>

                    <td className="px-6 py-5 text-sm text-slate-600">
                      {user.created_at
                        ? new Date(
                            user.created_at
                          ).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleGetUser(
                              user.id
                            )
                          }
                          disabled={
                            actionLoading ===
                            `get-${user.id}`
                          }
                          className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                        >
                          {actionLoading ===
                          `get-${user.id}`
                            ? "Loading..."
                            : "Edit"}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(
                              user.id
                            )
                          }
                          disabled={
                            actionLoading ===
                            `delete-${user.id}`
                          }
                          className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {actionLoading ===
                          `delete-${user.id}`
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default Users;