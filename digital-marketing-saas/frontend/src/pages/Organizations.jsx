import { useEffect, useState } from "react";

import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./Organizations.css";


function Organizations() {

  const [organizations, setOrganizations] = useState([]);

  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);

  const [creating, setCreating] = useState(false);


  // =====================================================
  // Form Data
  // =====================================================

  const [formData, setFormData] = useState({

    organization_name: "",

    admin_full_name: "",

    admin_email: "",

    admin_password: "",

    subscription_plan: "Starter"

  });


  // =====================================================
  // Load Organizations
  // =====================================================

  useEffect(() => {

    loadOrganizations();

  }, []);


  const loadOrganizations = async () => {

    try {

      const response = await api.get(
        "/organizations/"
      );

      setOrganizations(response.data);

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to load organizations"
      );

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // Handle Input
  // =====================================================

  const handleChange = (event) => {

    setFormData({

      ...formData,

      [event.target.name]:
        event.target.value

    });

  };


  // =====================================================
  // Reset Form
  // =====================================================

  const resetForm = () => {

    setFormData({

      organization_name: "",

      admin_full_name: "",

      admin_email: "",

      admin_password: "",

      subscription_plan: "Starter"

    });

  };


  // =====================================================
  // Create Organization
  // =====================================================

  const createOrganization = async (event) => {

    event.preventDefault();

    setCreating(true);

    try {

      await api.post(
        "/organizations/",
        formData
      );

      alert(
        "Organization and Admin created successfully"
      );


      // Reset form

      resetForm();


      // Close form

      setShowForm(false);


      // Reload organizations

      loadOrganizations();

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to create organization"
      );

    } finally {

      setCreating(false);

    }

  };


  // =====================================================
  // Loading
  // =====================================================

  if (loading) {

    return (

      <div>

        <Navbar />

        <div className="layout">

          <Sidebar />

          <main className="content">

            <h1>
              Organizations
            </h1>

            <p>
              Loading organizations...
            </p>

          </main>

        </div>

      </div>

    );

  }


  // =====================================================
  // Page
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

            <div>

              <h1>
                Organizations
              </h1>

              <p className="page-subtitle">
                Manage and monitor all organizations
              </p>

            </div>


            <button
              className="create-organization-btn"
              onClick={() =>
                setShowForm(!showForm)
              }
            >

              {showForm
                ? "Close"
                : "+ Create Organization"}

            </button>

          </div>


          {/* =================================================
              Create Organization Form
          ================================================= */}

          {showForm && (

            <div className="organization-form-card">

              <h2>
                Create Organization
              </h2>

              <p>
                Create an organization and its admin account.
              </p>


              <form
                onSubmit={createOrganization}
              >


                {/* =================================================
                    ORGANIZATION NAME
                ================================================= */}

                <div className="form-group">

                  <label>
                    Organization Name
                  </label>

                  <input
                    type="text"
                    name="organization_name"
                    placeholder="Enter organization name"
                    value={
                      formData.organization_name
                    }
                    onChange={handleChange}
                    required
                  />

                </div>


                {/* =================================================
                    ADMIN FULL NAME
                ================================================= */}

                <div className="form-group">

                  <label>
                    Admin Full Name
                  </label>

                  <input
                    type="text"
                    name="admin_full_name"
                    placeholder="Enter admin full name"
                    value={
                      formData.admin_full_name
                    }
                    onChange={handleChange}
                    required
                  />

                </div>


                {/* =================================================
                    ADMIN EMAIL
                ================================================= */}

                <div className="form-group">

                  <label>
                    Admin Email
                  </label>

                  <input
                    type="email"
                    name="admin_email"
                    placeholder="Enter admin email"
                    value={
                      formData.admin_email
                    }
                    onChange={handleChange}
                    required
                  />

                </div>


                {/* =================================================
                    ADMIN PASSWORD
                ================================================= */}

                <div className="form-group">

                  <label>
                    Admin Password
                  </label>

                  <input
                    type="password"
                    name="admin_password"
                    placeholder="Enter admin password"
                    value={
                      formData.admin_password
                    }
                    onChange={handleChange}
                    minLength="6"
                    required
                  />

                </div>


                {/* =================================================
                    SUBSCRIPTION PLAN
                ================================================= */}

                <div className="form-group">

                  <label>
                    Subscription Plan
                  </label>

                  <select
                    name="subscription_plan"
                    value={
                      formData.subscription_plan
                    }
                    onChange={handleChange}
                  >

                    <option value="Starter">
                      Starter
                    </option>

                    <option value="Professional">
                      Professional
                    </option>

                    <option value="Enterprise">
                      Enterprise
                    </option>

                  </select>

                </div>


                {/* =================================================
                    BUTTONS
                ================================================= */}

                <div className="form-actions">

                  <button
                    type="submit"
                    className="save-organization-btn"
                    disabled={creating}
                  >

                    {creating
                      ? "Creating..."
                      : "Create Organization"}

                  </button>


                  <button
                    type="button"
                    className="cancel-organization-btn"
                    onClick={() => {

                      setShowForm(false);

                      resetForm();

                    }}
                  >

                    Cancel

                  </button>

                </div>


              </form>

            </div>

          )}


          {/* =================================================
              Empty
          ================================================= */}

          {organizations.length === 0 && (

            <div className="empty-box">

              <h2>
                No Organizations
              </h2>

              <p>
                No organizations are available.
              </p>

            </div>

          )}


          {/* =================================================
              Organization Table
          ================================================= */}

          {organizations.length > 0 && (

            <div className="organization-table-container">

              <table className="organization-table">

                <thead>

                  <tr>

                    <th>
                      ID
                    </th>

                    <th>
                      Organization
                    </th>

                    <th>
                      Plan
                    </th>

                    <th>
                      Users
                    </th>

                    <th>
                      Stripe Customer
                    </th>

                    <th>
                      Created At
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {organizations.map(
                    (organization) => (

                      <tr
                        key={
                          organization.id
                        }
                      >

                        <td>
                          {organization.id}
                        </td>

                        <td>

                          <strong>
                            {organization.name}
                          </strong>

                        </td>

                        <td>

                          <span className="plan-badge">

                            {
                              organization.subscription_plan ||
                              "-"
                            }

                          </span>

                        </td>

                        <td>

                          {
                            organization.user_count ||
                            0
                          }

                        </td>

                        <td>

                          {
                            organization.stripe_customer_id ||
                            "Not connected"
                          }

                        </td>

                        <td>

                          {
                            organization.created_at
                              ? new Date(
                                  organization.created_at
                                ).toLocaleDateString()
                              : "-"
                          }

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </main>

      </div>

    </div>

  );

}


export default Organizations;