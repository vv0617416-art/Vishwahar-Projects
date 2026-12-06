
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Users,
  RefreshCw,
  ShieldCheck,
  UserRound,
  UserCheck,
  UserX,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import "./AdminUsers.css";

const PAGE_SIZE = 10;

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);

    try {
      const response = await api.get("/admin/users/", {
        params: {
          search: search.trim() || undefined,
          skip: page * PAGE_SIZE,
          limit: PAGE_SIZE,
        },
      });

      setUsers(response.data.users ?? []);
      setTotal(response.data.total ?? 0);
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Unable to load users.";

      toast.error(
        typeof message === "string"
          ? message
          : "Unable to load users."
      );

      setUsers([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSearch = (event) => {
    setSearch(event.target.value);
    setPage(0);
  };

  const handleStatusChange = async (user) => {
    const action = user.is_active ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}?`
    );

    if (!confirmed) return;

    setUpdatingId(user.id);

    try {
      await api.patch(`/admin/users/${user.id}/status`, {
        is_active: !user.is_active,
      });

      toast.success(
        `${user.name} has been ${action}d successfully.`
      );

      await fetchUsers();
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        `Unable to ${action} user.`;

      toast.error(
        typeof message === "string"
          ? message
          : `Unable to ${action} user.`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="admin-users-page">
      <header className="admin-users-header">
        <div>
          <div className="admin-users-eyebrow">
            <ShieldCheck size={16} />
            ADMINISTRATION
          </div>

          <h1>User Management</h1>

          <p>
            View registered users and manage their account status.
          </p>
        </div>

        <button
          className="admin-refresh-button"
          onClick={fetchUsers}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "admin-spin" : ""}
          />
          Refresh
        </button>
      </header>

      <section className="admin-users-summary">
        <div className="admin-summary-icon">
          <Users size={24} />
        </div>

        <div>
          <span>Total Registered Users</span>
          <strong>{total}</strong>
        </div>
      </section>

      <section className="admin-users-card">
        <div className="admin-users-toolbar">
          <div>
            <h2>Registered Users</h2>
            <p>Search and manage user accounts.</p>
          </div>

          <label className="admin-search-box">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search name or email..."
              value={search}
              onChange={handleSearch}
            />
          </label>
        </div>

        <div className="admin-table-wrapper">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="admin-table-message">
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="admin-table-message">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="admin-user-name">
                        <span className="admin-avatar">
                          <UserRound size={19} />
                        </span>

                        <div>
                          <strong>{user.name}</strong>
                          <small>ID: {user.id}</small>
                        </div>
                      </div>
                    </td>

                    <td>{user.email}</td>

                    <td>
                      <span
                        className={`admin-role ${
                          user.role === "admin"
                            ? "admin-role-admin"
                            : "admin-role-user"
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-status ${
                          user.is_active
                            ? "admin-status-active"
                            : "admin-status-inactive"
                        }`}
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      {user.created_at
                        ? new Date(user.created_at).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>
                      <button
                        className={`admin-status-button ${
                          user.is_active
                            ? "admin-deactivate-button"
                            : "admin-activate-button"
                        }`}
                        onClick={() => handleStatusChange(user)}
                        disabled={
                          updatingId === user.id ||
                          user.role === "admin"
                        }
                        title={
                          user.role === "admin"
                            ? "Admin accounts cannot be changed here"
                            : ""
                        }
                      >
                        {user.is_active ? (
                          <UserX size={15} />
                        ) : (
                          <UserCheck size={15} />
                        )}

                        {updatingId === user.id
                          ? "Updating..."
                          : user.is_active
                            ? "Deactivate"
                            : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <footer className="admin-users-pagination">
          <span>
            {total === 0
              ? "No users"
              : `Showing ${page * PAGE_SIZE + 1}–${Math.min(
                  (page + 1) * PAGE_SIZE,
                  total
                )} of ${total} users`}
          </span>

          <div>
            <button
              onClick={() => setPage((current) => current - 1)}
              disabled={page === 0 || loading}
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <span>
              {totalPages === 0 ? 0 : page + 1} / {totalPages}
            </span>

            <button
              onClick={() => setPage((current) => current + 1)}
              disabled={
                page + 1 >= totalPages || loading
              }
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}

export default AdminUsers;
