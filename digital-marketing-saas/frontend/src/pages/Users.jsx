import { useEffect, useState } from "react";
import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./Users.css";

function Users() {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "marketing_manager",
  });

  // =====================================================
  // Load Users
  // =====================================================

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await api.get("/users/");
      setUsers(response.data);
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
          "Failed to load users"
      );
    }
  };

  // =====================================================
  // Handle Input
  // =====================================================

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // =====================================================
  // Create User
  // =====================================================

  const createUser = async (e) => {
    e.preventDefault();

    try {
      await api.post("/users/", {
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        role: form.role,
      });

      alert("User created successfully");

      setForm({
        full_name: "",
        email: "",
        password: "",
        role: "marketing_manager",
      });

      setShowForm(false);

      loadUsers();

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
          "Failed to create user"
      );
    }
  };

  // =====================================================
  // Delete User
  // =====================================================

  const deleteUser = async (userId, userName) => {

    const confirmed = window.confirm(
      `Are you sure you want to delete ${userName}?`
    );

    if (!confirmed) {
      return;
    }

    try {

      await api.delete(
        `/users/${userId}`
      );

      alert("User deleted successfully");

      loadUsers();

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
          "Failed to delete user"
      );
    }
  };

  // =====================================================
  // Cancel Form
  // =====================================================

  const cancelForm = () => {

    setShowForm(false);

    setForm({
      full_name: "",
      email: "",
      password: "",
      role: "marketing_manager",
    });
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div>

      <Navbar />

      <div className="layout">

        <Sidebar />

        <main className="content">

          {/* =================================================
              Header
          ================================================= */}

          <div className="page-header">

            <h1>Users</h1>

            <button
              className="add-user-btn"
              onClick={() =>
                setShowForm(!showForm)
              }
            >
              + Add User
            </button>

          </div>


          {/* =================================================
              Create User Form
          ================================================= */}

          {showForm && (

            <div className="user-form">

              <h2>Create User</h2>

              <form onSubmit={createUser}>

                <input
                  type="text"
                  name="full_name"
                  placeholder="Full Name"
                  value={form.full_name}
                  onChange={handleChange}
                  required
                />

                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />

                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />

                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                >

                  <option value="marketing_manager">
                    Marketing Manager
                  </option>

                  <option value="client">
                    Client
                  </option>

                </select>


                <div className="form-buttons">

                  <button
                    type="submit"
                    className="create-btn"
                  >
                    Create User
                  </button>

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={cancelForm}
                  >
                    Cancel
                  </button>

                </div>

              </form>

            </div>
          )}


          {/* =================================================
              Users Table
          ================================================= */}

          <div className="users-table">

            <table>

              <thead>

                <tr>

                  <th>ID</th>

                  <th>Full Name</th>

                  <th>Email</th>

                  <th>Role</th>

                  <th>Status</th>

                  <th>Actions</th>

                </tr>

              </thead>


              <tbody>

                {users.length === 0 ? (

                  <tr>

                    <td
                      colSpan="6"
                      className="no-users"
                    >
                      No users found
                    </td>

                  </tr>

                ) : (

                  users.map((user) => (

                    <tr key={user.id}>

                      <td>
                        {user.id}
                      </td>


                      <td>
                        {user.full_name}
                      </td>


                      <td>
                        {user.email}
                      </td>


                      <td>

                        <span
                          className={`role ${user.role}`}
                        >
                          {user.role}
                        </span>

                      </td>


                      <td>

                        <span
                          className={
                            user.is_active
                              ? "active"
                              : "inactive"
                          }
                        >
                          {user.is_active
                            ? "Active"
                            : "Inactive"}
                        </span>

                      </td>


                      {/* =================================================
                          Actions
                      ================================================= */}

                      <td>

                        {user.role !== "super_admin" && (

                          <button
                            className="delete-btn"
                            onClick={() =>
                              deleteUser(
                                user.id,
                                user.full_name
                              )
                            }
                          >
                            Delete
                          </button>

                        )}

                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

        </main>

      </div>

    </div>
  );
}

export default Users;