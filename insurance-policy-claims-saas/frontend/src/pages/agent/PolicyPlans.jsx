import { useEffect, useState } from "react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

function PolicyPlans() {
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState("");

  // =========================
  // GET POLICY PLANS
  // =========================

  const getPlans = async () => {
    try {
      const response = await api.get(
        "/agent/policy-plans"
      );

      console.log("Policy Plans Response:", response.data);

      setPlans(response.data);
    } catch (error) {
      console.log(error);

      setError(
        error.response?.data?.detail ||
        "Failed to load policy plans"
      );
    }
  };

  useEffect(() => {
    getPlans();
  }, []);

  // =========================
  // PAGE
  // =========================

  return (
    <div className="app-layout">

      <Sidebar />

      <div className="main-area">

        <Navbar />

        <main className="dashboard">

          {/* =========================
              HEADING
          ========================= */}

          <div className="page-heading">

            <div>

              <h1>
                Policy Plans
              </h1>

              <p>
                View available insurance policy plans
              </p>

            </div>

          </div>


          {/* =========================
              ERROR
          ========================= */}

          {error && (
            <div className="error-box">
              {error}
            </div>
          )}


          {/* =========================
              POLICY PLANS
          ========================= */}

          <div className="table-container">

            {plans.length === 0 ? (

              <div className="empty-state">

                <p>
                  No policy plans found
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
                      Policy Name
                    </th>

                    <th>
                      Premium
                    </th>

                    <th>
                      Coverage
                    </th>

                    <th>
                      Status
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {plans.map((plan) => {

                    // Support different possible backend field names
                    const policyName =
                      plan.name ??
                      plan.policy_name ??
                      plan.title ??
                      "-";

                    const premium =
                      plan.premium ??
                      plan.premium_amount ??
                      plan.price ??
                      null;

                    const coverage =
                      plan.coverage_amount ??
                      plan.coverage ??
                      plan.coverage_limit ??
                      null;

                    const status =
                      plan.status ??
                      "Active";

                    return (

                      <tr
                        key={plan.id}
                      >

                        {/* ID */}

                        <td>
                          #{plan.id}
                        </td>


                        {/* POLICY NAME */}

                        <td>
                          {policyName}
                        </td>


                        {/* PREMIUM */}

                        <td>
                          {premium !== null
                            ? `₹${Number(premium).toLocaleString("en-IN")}`
                            : "-"
                          }
                        </td>


                        {/* COVERAGE */}

                        <td>
                          {coverage !== null
                            ? `₹${Number(coverage).toLocaleString("en-IN")}`
                            : "-"
                          }
                        </td>


                        {/* STATUS */}

                        <td>
                          {status}
                        </td>

                      </tr>

                    );

                  })}

                </tbody>

              </table>

            )}

          </div>

        </main>

      </div>

    </div>
  );
}

export default PolicyPlans;