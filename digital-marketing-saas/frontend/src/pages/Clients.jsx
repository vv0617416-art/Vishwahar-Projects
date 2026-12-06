import { useEffect, useState } from "react";
import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./Clients.css";

function Clients() {

  const [clients, setClients] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    company_name: "",
    contact_name: "",
    email: "",
    phone: "",
    password: ""
  });


  // =====================================================
  // Load Clients
  // =====================================================

  useEffect(() => {
    loadClients();
  }, []);


  const loadClients = async () => {

    try {

      const response = await api.get("/clients/");

      setClients(response.data);

    } catch (error) {

      console.error(error);

    }

  };


  // =====================================================
  // Handle Input
  // =====================================================

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };


  // =====================================================
  // Reset Form
  // =====================================================

  const resetForm = () => {

    setForm({
      company_name: "",
      contact_name: "",
      email: "",
      phone: "",
      password: ""
    });

    setEditId(null);

  };


  // =====================================================
  // Create / Update
  // =====================================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      // -------------------------------------------------
      // Update Client
      // -------------------------------------------------

      if (editId) {

        const updateData = {

          company_name:
            form.company_name,

          contact_name:
            form.contact_name,

          email:
            form.email,

          phone:
            form.phone

        };


        await api.put(
          `/clients/${editId}`,
          updateData
        );


        alert(
          "Client updated successfully"
        );

      }

      // -------------------------------------------------
      // Create Client
      // -------------------------------------------------

      else {

        if (!form.password) {

          alert(
            "Password is required for client login"
          );

          return;

        }


        const createData = {

          company_name:
            form.company_name,

          contact_name:
            form.contact_name,

          email:
            form.email,

          phone:
            form.phone,

          password:
            form.password

        };


        await api.post(
          "/clients/",
          createData
        );


        alert(
          "Client created successfully"
        );

      }


      // -------------------------------------------------
      // Reset
      // -------------------------------------------------

      resetForm();

      setShowForm(false);

      loadClients();

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Operation failed"
      );

    }

  };


  // =====================================================
  // Edit Client
  // =====================================================

  const editClient = (client) => {

    setForm({

      company_name:
        client.company_name,

      contact_name:
        client.contact_name,

      email:
        client.email,

      phone:
        client.phone,

      password: ""

    });

    setEditId(client.id);

    setShowForm(true);

  };


  // =====================================================
  // Delete Client
  // =====================================================

  const deleteClient = async (id) => {

    if (
      !window.confirm(
        "Delete this client and login account?"
      )
    ) {

      return;

    }


    try {

      await api.delete(
        `/clients/${id}`
      );


      alert(
        "Client and login account deleted successfully"
      );


      loadClients();

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to delete client"
      );

    }

  };


  // =====================================================
  // Cancel
  // =====================================================

  const cancelForm = () => {

    resetForm();

    setShowForm(false);

  };


  // =====================================================
  // Open Create Form
  // =====================================================

  const openCreateForm = () => {

    resetForm();

    setShowForm(true);

  };


  return (

    <div>

      <Navbar />


      <div className="layout">

        <Sidebar />


        <main className="content">


          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <div className="page-header">

            <h1>Clients</h1>


            <button
              onClick={openCreateForm}
            >
              + Add Client
            </button>

          </div>


          {/* =================================================
              CLIENT FORM
          ================================================= */}

          {showForm && (

            <div className="client-form">

              <h2>

                {editId
                  ? "Update Client"
                  : "Create Client"}

              </h2>


              <form
                onSubmit={handleSubmit}
              >


                {/* Company Name */}

                <input
                  name="company_name"
                  placeholder="Company Name"
                  value={form.company_name}
                  onChange={handleChange}
                  required
                />


                {/* Contact Name */}

                <input
                  name="contact_name"
                  placeholder="Contact Name"
                  value={form.contact_name}
                  onChange={handleChange}
                  required
                />


                {/* Email */}

                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />


                {/* Phone */}

                <input
                  name="phone"
                  placeholder="Phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />


                {/* =================================================
                    PASSWORD
                    Create only
                ================================================= */}

                {!editId && (

                  <input
                    type="password"
                    name="password"
                    placeholder="Client Login Password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                  />

                )}


                {/* =================================================
                    BUTTONS
                ================================================= */}

                <div>

                  <button
                    type="submit"
                  >

                    {editId
                      ? "Update Client"
                      : "Create Client"}

                  </button>


                  <button
                    type="button"
                    onClick={cancelForm}
                    style={{
                      marginLeft: "10px",
                      background: "#6b7280"
                    }}
                  >

                    Cancel

                  </button>

                </div>


              </form>

            </div>

          )}


          {/* =================================================
              CLIENT TABLE
          ================================================= */}

          <div className="client-table">

            <table>

              <thead>

                <tr>

                  <th>ID</th>

                  <th>Company</th>

                  <th>Contact</th>

                  <th>Email</th>

                  <th>Phone</th>

                  <th>Actions</th>

                </tr>

              </thead>


              <tbody>

                {clients.map(
                  (client) => (

                    <tr
                      key={client.id}
                    >

                      <td>
                        {client.id}
                      </td>


                      <td>
                        {client.company_name}
                      </td>


                      <td>
                        {client.contact_name}
                      </td>


                      <td>
                        {client.email}
                      </td>


                      <td>
                        {client.phone}
                      </td>


                      <td>

                        {/* Edit */}

                        <button
                          onClick={() =>
                            editClient(client)
                          }
                          style={{
                            background:
                              "#2563eb",
                            marginRight:
                              "8px"
                          }}
                        >

                          Edit

                        </button>


                        {/* Delete */}

                        <button
                          onClick={() =>
                            deleteClient(
                              client.id
                            )
                          }
                        >

                          Delete

                        </button>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>


        </main>

      </div>

    </div>

  );

}

export default Clients;