import { useEffect, useState } from "react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

function Dashboard() {
  const [policies, setPolicies] = useState([]);
  const [claims, setClaims] = useState([]);
  const [error, setError] = useState("");

  // =========================
  // GET CUSTOMER DATA
  // =========================

  const getData = async () => {
    try {
      const policiesResponse = await api.get(
        "/customer-policies/my-policies"
      );

      const claimsResponse = await api.get(
        "/claims/my-claims"
      );

      setPolicies(policiesResponse.data);
      setClaims(claimsResponse.data);
      setError("");
    } catch (error) {
      console.log(error);

      setError(
        error.response?.data?.detail ||
        "Failed to load dashboard"
      );
    }
  };

  useEffect(() => {
    getData();
  }, []);

  // =========================
  // DOWNLOAD CERTIFICATE
  // =========================

  const downloadCertificate = async (policyId) => {
    try {
      const response = await api.get(
        `/documents/policy/${policyId}`,
        {
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = url;
      link.download = `policy_certificate_${policyId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.log(error);

      alert("Policy certificate not available");
    }
  };

  // =========================
  // DOWNLOAD RECEIPT
  // =========================

  const downloadReceipt = async (policyId) => {
    try {
      const response = await api.get(
        `/documents/payment/policy/${policyId}`,
        {
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = url;
      link.download = `premium_receipt_${policyId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.detail ||
        "Premium receipt not available"
      );
    }
  };

  // =========================
  // PAGE
  // =========================

  return (
    <div className="app-layout">

      <Sidebar />

      <div className="main-area">

        <Navbar />

        <main className="dashboard">

          {/* PAGE HEADING */}

          <div className="page-heading">
            <div>
              <h1>Customer Dashboard</h1>

              <p>
                Welcome to your insurance dashboard
              </p>
            </div>
          </div>

          {/* ERROR */}

          {error && (
            <div className="error-box">
              {error}
            </div>
          )}

          {/* DASHBOARD CARDS */}

          <div className="dashboard-cards">

            <div className="card">
              <h3>My Policies</h3>

              <h2>
                {policies.length}
              </h2>
            </div>

            <div className="card">
              <h3>My Claims</h3>

              <h2>
                {claims.length}
              </h2>
            </div>

          </div>

          {/* MY POLICIES */}

          <div className="table-container">

            <h2>My Policies</h2>

            {policies.length === 0 ? (

              <div className="empty-state">
                <p>No policies found</p>
              </div>

            ) : (

              <table>

                <thead>
                  <tr>

                    <th>
                      Policy
                    </th>

                    <th>
                      Start Date
                    </th>

                    <th>
                      Expiry Date
                    </th>

                    <th>
                      Status
                    </th>

                    <th>
                      Action
                    </th>

                  </tr>
                </thead>

                <tbody>

                  {policies.map((policy) => {

                    const policyId =
                      policy.policy_id ||
                      policy.id;

                    return (
                      <tr key={policyId}>

                        {/* POLICY */}

                        <td>
                          {policy.policy_name ||
                           policy.name ||
                           "Insurance Policy"}
                        </td>

                        {/* START DATE */}

                        <td>
                          {policy.start_date}
                        </td>

                        {/* EXPIRY DATE */}

                        <td>
                          {policy.expiry_date}
                        </td>

                        {/* STATUS */}

                        <td>
                          {policy.status}
                        </td>

                        {/* ACTIONS */}

                        <td>

                          <button
                            className="primary-btn"
                            onClick={() =>
                              downloadCertificate(
                                policyId
                              )
                            }
                          >
                            Download Certificate
                          </button>

                          <button
                            className="secondary-btn"
                            onClick={() =>
                              downloadReceipt(
                                policyId
                              )
                            }
                          >
                            Download Receipt
                          </button>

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

export default Dashboard;