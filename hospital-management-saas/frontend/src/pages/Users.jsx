import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import CreateUserModal from "../components/CreateUserModal";

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const res = await api.get("/users");

      setUsers(res.data);

    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
        "Failed to load users"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleEdit = (user) => {
    setEditingUser(user);
    setShowCreateModal(true);
  };

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`/users/${id}`);

      toast.success("User deleted successfully");

      fetchUsers();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to delete user"
      );

    }

  };

  const handleClose = () => {
    setEditingUser(null);
    setShowCreateModal(false);
  };

  const filteredUsers = users.filter((user) =>
    user.full_name
      .toLowerCase()
      .includes(search.toLowerCase()) ||
    user.email
      .toLowerCase()
      .includes(search.toLowerCase()) ||
    user.role
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >

        <h2>Users</h2>

        <button
          onClick={() => {
            setEditingUser(null);
            setShowCreateModal(true);
          }}
          style={{
            padding: "10px 18px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          + Add User
        </button>

      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "20px",
        }}
      >

        <input
          type="text"
          placeholder="Search user..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          style={{
            width: "300px",
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "8px",
          }}
        />

        <button
          onClick={fetchUsers}
          style={{
            background: "#16a34a",
            color: "#fff",
            border: "none",
            padding: "10px 18px",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Refresh
        </button>

      </div>

      <table
        border="1"
        cellPadding="10"
        width="100%"
        style={{
          borderCollapse: "collapse",
          background: "#fff",
        }}
      >

        <thead>

          <tr>
            <th>#</th>
            <th>Hospital ID</th>
            <th>Full Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>

        </thead>

        <tbody>

          {loading ? (

            <tr>
              <td
                colSpan="6"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                Loading...
              </td>
            </tr>

          ) : filteredUsers.length > 0 ? (

            filteredUsers.map((user, index) => (

              <tr key={user.id}>

                <td>{index + 1}</td>

                <td>{user.hospital_id}</td>

                <td>{user.full_name}</td>

                <td>{user.email}</td>

                <td>

                  <span
                    style={{
                      padding: "5px 10px",
                      borderRadius: "20px",
                      color: "#fff",
                      background:
                        user.role === "Super Admin"
                          ? "#dc2626"
                          : user.role === "Hospital Admin"
                          ? "#2563eb"
                          : user.role === "Doctor"
                          ? "#16a34a"
                          : user.role === "Receptionist"
                          ? "#f59e0b"
                          : user.role === "Pharmacist"
                          ? "#9333ea"
                          : user.role === "Lab Technician"
                          ? "#0ea5e9"
                          : "#6b7280",
                    }}
                  >
                    {user.role}
                  </span>

                </td>

                <td>

                  <button
                    onClick={() => handleEdit(user)}
                    style={{
                      background: "orange",
                      color: "white",
                      border: "none",
                      padding: "6px 12px",
                      marginRight: "10px",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      handleDelete(user.id)
                    }
                    style={{
                      background: "red",
                      color: "white",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>

                </td>

              </tr>

            ))

          ) : (

            <tr>

              <td
                colSpan="6"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                No users found
              </td>

            </tr>

          )}

        </tbody>

      </table>

      <CreateUserModal
        show={showCreateModal}
        onClose={handleClose}
        fetchUsers={fetchUsers}
        editingUser={editingUser}
      />

    </div>
  );
}

export default Users;