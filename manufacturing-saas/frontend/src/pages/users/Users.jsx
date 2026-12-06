import { useEffect, useState } from "react";
import {
  Users as UsersIcon,
  Plus,
  RefreshCw,
  Search,
  Building2,
  Power,
  Eye,
} from "lucide-react";

import api from "../../api/axios";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [organizationId, setOrganizationId] = useState("");
  const [assigningOrganization, setAssigningOrganization] = useState(false);

  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "operator",
  });

  // ================================
  // LOAD ALL USERS
  // ================================

  const loadUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/users/");

      const data = response.data;

      setUsers(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // ================================
  // FORM CHANGE
  // ================================

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // ================================
  // CREATE USER
  // ================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    try {
      await api.post("/users/", {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      });

      setMessage("User created successfully.");

      setShowForm(false);

      setForm({
        name: "",
        email: "",
        password: "",
        role: "operator",
      });

      await loadUsers();
    } catch (err) {
      const detail = err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map((item) => item.msg)
            .join(", ")
        );
      } else {
        setError(
          detail || "Unable to create user."
        );
      }
    }
  };

  // ================================
  // GET SINGLE USER
  // ================================

  const handleViewUser = async (userId) => {
    setError("");
    setMessage("");

    try {
      const response = await api.get(
        `/users/${userId}`
      );

      setSelectedUser(response.data);
      setOrganizationId(
        response.data.organization_id ?? ""
      );

      setShowDetails(true);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load user details."
      );
    }
  };

  // ================================
  // ASSIGN ORGANIZATION
  // ================================

  const handleAssignOrganization = async () => {
    if (!selectedUser) return;

    if (!organizationId) {
      setError("Please enter an organization ID.");
      return;
    }

    setError("");
    setMessage("");
    setAssigningOrganization(true);

    try {
      const response = await api.patch(
        `/users/${selectedUser.id}/organization`,
        {
          organization_id: Number(organizationId),
        }
      );

      setSelectedUser(response.data);

      setMessage(
        "Organization assigned successfully."
      );

      await loadUsers();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to assign organization."
      );
    } finally {
      setAssigningOrganization(false);
    }
  };

  // ================================
  // UPDATE USER STATUS
  // ================================

  const handleStatusChange = async (
    userId,
    currentStatus
  ) => {
    setError("");
    setMessage("");
    setUpdatingStatus(true);

    try {
      const newStatus = !currentStatus;

      const response = await api.patch(
        `/users/${userId}/status`,
        null,
        {
          params: {
            is_active: newStatus,
          },
        }
      );

      setMessage(
        newStatus
          ? "User activated successfully."
          : "User deactivated successfully."
      );

      if (
        selectedUser &&
        selectedUser.id === userId
      ) {
        setSelectedUser(response.data);
      }

      await loadUsers();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update user status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  // ================================
  // RESET FORM
  // ================================

  const closeForm = () => {
    setShowForm(false);

    setForm({
      name: "",
      email: "",
      password: "",
      role: "operator",
    });
  };

  // ================================
  // ROLE DISPLAY
  // ================================

  const formatRole = (role) => {
    if (!role) return "—";

    return role
      .replaceAll("_", " ")
      .replace(/\b\w/g, (char) =>
        char.toUpperCase()
      );
  };

  // ================================
  // UI
  // ================================

  return (
    <div className="space-y-6">

      {/* ================================
          HEADER
      ================================= */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            User Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage users, roles, organizations and status.
          </p>
        </div>

        <div className="flex gap-3">

          <button
            onClick={loadUsers}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                loading ? "animate-spin" : ""
              }
            />

            Refresh
          </button>

          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />

            Create User
          </button>

        </div>
      </div>

      {/* ================================
          ERROR MESSAGE
      ================================= */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {String(error)}
        </div>
      )}

      {/* ================================
          SUCCESS MESSAGE
      ================================= */}

      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* ================================
          CREATE USER FORM
      ================================= */}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Create New User
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Add a new system user.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">

            {/* NAME */}

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Full name"
              className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
              required
            />

            {/* EMAIL */}

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email address"
              className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
              required
            />

            {/* PASSWORD */}

            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Password"
              className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
              required
            />

            {/* ROLE */}

            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="operator">
                Operator
              </option>

              <option value="production_manager">
                Production Manager
              </option>

              <option value="quality_manager">
                Quality Manager
              </option>

              <option value="inventory_manager">
                Inventory Manager
              </option>
            </select>

          </div>

          <div className="flex gap-3">

            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700"
            >
              Save User
            </button>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-slate-200 px-5 py-2.5 font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

          </div>
        </form>
      )}

      {/* ================================
          USER DETAILS / ORGANIZATION
      ================================= */}

      {showDetails && selectedUser && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-5 flex items-center justify-between">

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                User Details
              </h2>

              <p className="text-sm text-slate-500">
                Manage user information and organization.
              </p>
            </div>

            <button
              onClick={() => {
                setShowDetails(false);
                setSelectedUser(null);
              }}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Close
            </button>

          </div>

          <div className="grid gap-4 md:grid-cols-2">

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                ID
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {selectedUser.id}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Name
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {selectedUser.name || "—"}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Email
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {selectedUser.email || "—"}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Role
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {formatRole(selectedUser.role)}
              </p>
            </div>

          </div>

          {/* ASSIGN ORGANIZATION */}

          <div className="mt-6 rounded-xl border border-slate-200 p-5">

            <div className="mb-4 flex items-center gap-3">

              <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
                <Building2 size={18} />
              </div>

              <div>
                <h3 className="font-bold text-slate-800">
                  Assign Organization
                </h3>

                <p className="text-sm text-slate-500">
                  Current organization:{" "}
                  {selectedUser.organization_id ?? "Not assigned"}
                </p>
              </div>

            </div>

            <div className="flex flex-col gap-3 sm:flex-row">

              <input
                type="number"
                value={organizationId}
                onChange={(e) =>
                  setOrganizationId(e.target.value)
                }
                placeholder="Organization ID"
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
              />

              <button
                onClick={handleAssignOrganization}
                disabled={assigningOrganization}
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {assigningOrganization
                  ? "Assigning..."
                  : "Assign Organization"}
              </button>

            </div>

          </div>

        </div>
      )}

      {/* ================================
          ALL USERS
      ================================= */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-slate-100 p-5">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <UsersIcon size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                All Users
              </h2>

              <p className="text-sm text-slate-500">
                {users.length} users
              </p>
            </div>

          </div>

        </div>

        {/* LOADING */}

        {loading ? (
          <p className="p-8 text-center text-slate-500">
            Loading users...
          </p>
        ) : users.length === 0 ? (
          <p className="p-8 text-center text-slate-500">
            No users found.
          </p>
        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">

                <tr>

                  <th className="px-5 py-4">
                    User
                  </th>

                  <th className="px-5 py-4">
                    Role
                  </th>

                  <th className="px-5 py-4">
                    Organization
                  </th>

                  <th className="px-5 py-4">
                    Status
                  </th>

                  <th className="px-5 py-4">
                    Actions
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {users.map((user) => {

                  const isActive =
                    user.is_active !== undefined
                      ? user.is_active
                      : true;

                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-slate-50"
                    >

                      {/* USER */}

                      <td className="px-5 py-4">

                        <p className="font-semibold text-slate-800">
                          {user.name || "—"}
                        </p>

                        <p className="mt-1 text-slate-500">
                          {user.email}
                        </p>

                      </td>

                      {/* ROLE */}

                      <td className="px-5 py-4">

                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {formatRole(user.role)}
                        </span>

                      </td>

                      {/* ORGANIZATION */}

                      <td className="px-5 py-4 text-slate-600">

                        {user.organization_id ?? "Not assigned"}

                      </td>

                      {/* STATUS */}

                      <td className="px-5 py-4">

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {isActive
                            ? "Active"
                            : "Inactive"}
                        </span>

                      </td>

                      {/* ACTIONS */}

                      <td className="px-5 py-4">

                        <div className="flex items-center gap-2">

                          {/* VIEW */}

                          <button
                            onClick={() =>
                              handleViewUser(user.id)
                            }
                            title="View User"
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                          >
                            <Eye size={16} />
                          </button>

                          {/* STATUS */}

                          <button
                            onClick={() =>
                              handleStatusChange(
                                user.id,
                                isActive
                              )
                            }
                            disabled={updatingStatus}
                            title={
                              isActive
                                ? "Deactivate User"
                                : "Activate User"
                            }
                            className={`rounded-lg p-2 ${
                              isActive
                                ? "border border-red-200 text-red-600 hover:bg-red-50"
                                : "border border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                            } disabled:opacity-50`}
                          >
                            <Power size={16} />
                          </button>

                        </div>

                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}