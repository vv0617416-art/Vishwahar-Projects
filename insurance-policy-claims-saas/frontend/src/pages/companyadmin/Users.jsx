import { useEffect, useState } from "react";
import {
  Users as UsersIcon,
  UserPlus,
  Search,
  Filter,
  X
} from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

function Users() {

  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [roleFilter, setRoleFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);

  const [creating, setCreating] = useState(false);

  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "customer"
  });


  // ============================================================
  // GET COMPANY USERS
  // ============================================================

  const fetchUsers = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await api.get(
        "/users/company-users"
      );

      setUsers(response.data);

    } catch (error) {

      console.error(error);

      setError(
        error.response?.data?.detail ||
        "Failed to load users"
      );

    } finally {

      setLoading(false);

    }
  };


  // ============================================================
  // LOAD USERS
  // ============================================================

  useEffect(() => {

    fetchUsers();

  }, []);


  // ============================================================
  // FORM CHANGE
  // ============================================================

  const handleChange = (e) => {

    const {
      name,
      value
    } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });

  };


  // ============================================================
  // OPEN CREATE MODAL
  // ============================================================

  const openCreateModal = () => {

    setFormData({
      full_name: "",
      email: "",
      password: "",
      role: "customer"
    });

    setFormError("");

    setShowModal(true);

  };


  // ============================================================
  // CLOSE MODAL
  // ============================================================

  const closeModal = () => {

    if (creating) {
      return;
    }

    setShowModal(false);

    setFormError("");

  };


  // ============================================================
  // CREATE USER
  // ============================================================

  const handleCreateUser = async (e) => {

    e.preventDefault();

    try {

      setCreating(true);

      setFormError("");

      const payload = {
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password
      };


      // ========================================================
      // CUSTOMER
      // ========================================================

      if (formData.role === "customer") {

        await api.post(
          "/users/customer",
          payload
        );

      }


      // ========================================================
      // AGENT / SURVEYOR
      // ========================================================

      else {

        await api.post(
          "/users/company-user",
          {
            ...payload,
            role: formData.role
          }
        );

      }


      // Close modal
      setShowModal(false);

      // Reset form
      setFormData({
        full_name: "",
        email: "",
        password: "",
        role: "customer"
      });

      // Refresh users
      await fetchUsers();

    } catch (error) {

      console.error(error);

      setFormError(
        error.response?.data?.detail ||
        "Failed to create user"
      );

    } finally {

      setCreating(false);

    }

  };


  // ============================================================
  // FILTER USERS
  // ============================================================

  const filteredUsers = users.filter((user) => {

    const searchText =
      search.toLowerCase();

    const matchesSearch =
      user.full_name
        ?.toLowerCase()
        .includes(searchText) ||

      user.email
        ?.toLowerCase()
        .includes(searchText);


    const matchesRole =
      roleFilter === "all" ||
      user.role === roleFilter;


    return (
      matchesSearch &&
      matchesRole
    );

  });


  return (

    <div className="app-layout">


      {/* ======================================================
          SIDEBAR
      ====================================================== */}

      <Sidebar />


      {/* ======================================================
          MAIN AREA
      ====================================================== */}

      <div className="main-area">

        <Navbar />


        <main className="dashboard">


          {/* ==================================================
              HEADER
          ================================================== */}

          <div className="page-heading policy-header">

            <div>

              <h1>
                Users
              </h1>

              <p>
                Manage customers, agents and surveyors
              </p>

            </div>


            <button
              className="primary-btn"
              onClick={openCreateModal}
            >

              <UserPlus size={18} />

              Create User

            </button>

          </div>


          {/* ==================================================
              ERROR
          ================================================== */}

          {error && (

            <div className="error-box">
              {error}
            </div>

          )}


          {/* ==================================================
              FILTER BAR
          ================================================== */}

          <div className="users-filter-bar">


            {/* SEARCH */}

            <div className="search-box">

              <Search size={18} />

              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

            </div>


            {/* ROLE FILTER */}

            <div className="role-filter">

              <Filter size={18} />

              <select
                value={roleFilter}
                onChange={(e) =>
                  setRoleFilter(e.target.value)
                }
              >

                <option value="all">
                  All Roles
                </option>

                <option value="customer">
                  Customer
                </option>

                <option value="agent">
                  Agent
                </option>

                <option value="surveyor">
                  Surveyor
                </option>

              </select>

            </div>

          </div>


          {/* ==================================================
              USER TABLE
          ================================================== */}

          <div className="table-container">

            {loading ? (

              <div className="empty-state">
                Loading users...
              </div>

            ) : filteredUsers.length === 0 ? (

              <div className="empty-state">

                <UsersIcon size={40} />

                <p>
                  No users found
                </p>

              </div>

            ) : (

              <table>

                <thead>

                  <tr>

                    <th>
                      ID
                    </th>

                    <th>
                      Name
                    </th>

                    <th>
                      Email
                    </th>

                    <th>
                      Role
                    </th>

                    <th>
                      Company ID
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {filteredUsers.map((user) => (

                    <tr key={user.id}>

                      <td>
                        #{user.id}
                      </td>

                      <td>
                        <strong>
                          {user.full_name}
                        </strong>
                      </td>

                      <td>
                        {user.email}
                      </td>

                      <td>

                        <span
                          className={
                            `role-badge role-${user.role}`
                          }
                        >
                          {user.role}
                        </span>

                      </td>

                      <td>
                        {user.company_id ?? "-"}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            )}

          </div>

        </main>

      </div>


      {/* ======================================================
          CREATE USER MODAL
      ====================================================== */}

      {showModal && (

        <div className="modal-overlay">

          <div className="modal">


            {/* =================================================
                MODAL HEADER
            ================================================= */}

            <div className="modal-header">

              <div>

                <h2>
                  Create User
                </h2>

                <p>
                  Create a new user for your company
                </p>

              </div>


              <button
                className="close-btn"
                onClick={closeModal}
              >

                <X size={20} />

              </button>

            </div>


            {/* =================================================
                FORM
            ================================================= */}

            <form
              onSubmit={handleCreateUser}
            >


              {/* FULL NAME */}

              <div className="form-group">

                <label>
                  Full Name
                </label>

                <input
                  type="text"
                  name="full_name"
                  placeholder="Enter full name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* EMAIL */}

              <div className="form-group">

                <label>
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  placeholder="Enter email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* PASSWORD */}

              <div className="form-group">

                <label>
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

              </div>


              {/* ROLE */}

              <div className="form-group">

                <label>
                  Role
                </label>

                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                >

                  <option value="customer">
                    Customer
                  </option>

                  <option value="agent">
                    Agent
                  </option>

                  <option value="surveyor">
                    Surveyor
                  </option>

                </select>

              </div>


              {/* FORM ERROR */}

              {formError && (

                <div className="error-box">

                  {formError}

                </div>

              )}


              {/* ACTIONS */}

              <div className="modal-actions">

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={closeModal}
                  disabled={creating}
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="primary-btn"
                  disabled={creating}
                >

                  {creating
                    ? "Creating..."
                    : "Create User"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>

  );
}

export default Users;