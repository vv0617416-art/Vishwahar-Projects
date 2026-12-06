import { useEffect, useState } from "react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";


function Dashboard() {

  const [companies, setCompanies] = useState([]);

  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);

  const [companyName, setCompanyName] = useState("");

  const [subscriptionPlan, setSubscriptionPlan] = useState("Basic");

  const [message, setMessage] = useState("");


  // =====================================================
  // GET COMPANIES
  // =====================================================

  const getCompanies = async () => {

    try {

      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://127.0.0.1:8000/companies/",
        {
          method: "GET",

          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {

        throw new Error(
          "Failed to load companies"
        );

      }

      const data = await response.json();

      setCompanies(data);

    } catch (error) {

      console.log(error);

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // CREATE COMPANY
  // =====================================================

  const createCompany = async (e) => {

    e.preventDefault();

    try {

      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://127.0.0.1:8000/companies/",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            company_name: companyName,
            subscription_plan: subscriptionPlan
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {

        setMessage(
          data?.detail ||
          "Failed to create company"
        );

        return;

      }

      setMessage(
        "Company created successfully"
      );

      setCompanyName("");

      setSubscriptionPlan("Basic");

      setShowForm(false);

      getCompanies();

    } catch (error) {

      console.log(error);

      setMessage(
        "Something went wrong"
      );

    }

  };


  // =====================================================
  // LOAD COMPANIES
  // =====================================================

  useEffect(() => {

    getCompanies();

  }, []);


  // =====================================================
  // PAGE
  // =====================================================

  return (

    <div className="app-layout">


      {/* SIDEBAR */}

      <Sidebar />


      {/* MAIN */}

      <div className="main-area">


        {/* NAVBAR */}

        <Navbar />


        {/* CONTENT */}

        <main className="dashboard">


          {/* HEADING */}

          <div className="page-heading">

            <div>

              <h1>
                Super Admin Dashboard
              </h1>

              <p>
                Manage insurance companies
              </p>

            </div>

          </div>


          {/* CREATE BUTTON */}

          <button
            className="primary-btn"
            onClick={() =>
              setShowForm(!showForm)
            }
          >

            {showForm
              ? "Close"
              : "Create Company"}

          </button>


          {/* MESSAGE */}

          {message && (

            <div className="success-box">

              {message}

            </div>

          )}


          {/* CREATE FORM */}

          {showForm && (

            <div className="form-container">

              <h2>
                Create Company
              </h2>


              <form
                onSubmit={createCompany}
              >


                {/* COMPANY NAME */}

                <div className="form-group">

                  <label>
                    Company Name
                  </label>

                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) =>
                      setCompanyName(
                        e.target.value
                      )
                    }
                    placeholder="Enter company name"
                    required
                  />

                </div>


                {/* SUBSCRIPTION */}

                <div className="form-group">

                  <label>
                    Subscription Plan
                  </label>

                  <select
                    value={subscriptionPlan}
                    onChange={(e) =>
                      setSubscriptionPlan(
                        e.target.value
                      )
                    }
                  >

                    <option value="Basic">
                      Basic
                    </option>

                    <option value="Premium">
                      Premium
                    </option>

                    <option value="Enterprise">
                      Enterprise
                    </option>

                  </select>

                </div>


                {/* SUBMIT */}

                <button
                  type="submit"
                  className="primary-btn"
                >
                  Create Company
                </button>


              </form>

            </div>

          )}


          {/* COMPANIES */}

          {loading ? (

            <div className="empty-state">

              <p>
                Loading companies...
              </p>

            </div>

          ) : companies.length === 0 ? (

            <div className="empty-state">

              <h3>
                No Companies Found
              </h3>

            </div>

          ) : (

            <div className="table-container">


              <h2>
                Insurance Companies
              </h2>


              <table>

                <thead>

                  <tr>

                    <th>
                      Company ID
                    </th>

                    <th>
                      Company Name
                    </th>

                    <th>
                      Subscription Plan
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {companies.map(
                    (company) => (

                      <tr
                        key={company.id}
                      >

                        <td>
                          #{company.id}
                        </td>

                        <td>
                          {company.company_name}
                        </td>

                        <td>
                          {company.subscription_plan}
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

export default Dashboard;