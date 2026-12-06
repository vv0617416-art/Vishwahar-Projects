import { useEffect, useState } from "react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";

function Claims() {
  const [policies, setPolicies] = useState([]);
  const [claims, setClaims] = useState([]);

  const [policyId, setPolicyId] = useState("");
  const [reason, setReason] = useState("");
  const [amount, setAmount] = useState("");

  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  // =========================
  // GET MY POLICIES
  // =========================

  const getPolicies = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/customer-policies/my-policies",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setPolicies(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  // =========================
  // GET MY CLAIMS
  // =========================

  const getClaims = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/claims/my-claims",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setClaims(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getPolicies();
    getClaims();
  }, []);

  // =========================
  // SUBMIT CLAIM
  // =========================

  const submitClaim = async (e) => {
    e.preventDefault();

    if (!policyId || !reason || !amount) {
      alert("Please fill all fields");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/claims/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            policy_id: Number(policyId),
            claim_reason: reason,
            claim_amount: Number(amount),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.log(data);

        alert(
          data.detail
            ? JSON.stringify(data.detail)
            : "Failed to submit claim"
        );

        return;
      }

      alert("Claim submitted successfully");

      setPolicyId("");
      setReason("");
      setAmount("");

      getClaims();
    } catch (error) {
      console.log(error);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-area">
        <Navbar />

        <main className="dashboard">

          {/* =========================
              PAGE HEADING
          ========================= */}

          <div className="page-heading">
            <div>
              <h1>My Claims</h1>

              <p>
                Submit and view your insurance claims
              </p>
            </div>
          </div>

          {/* =========================
              SUBMIT CLAIM
          ========================= */}

          <div
            className="table-container"
            style={{
              padding: "28px",
              marginBottom: "24px",
            }}
          >
            <div style={{ marginBottom: "24px" }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: "24px",
                  fontWeight: "700",
                  color: "#172033",
                }}
              >
                Submit Claim
              </h2>

              <p
                style={{
                  marginTop: "6px",
                  marginBottom: 0,
                  color: "#64748b",
                  fontSize: "14px",
                }}
              >
                Provide the details of your insurance claim
              </p>
            </div>

            <form onSubmit={submitClaim}>

              {/* =========================
                  POLICY
              ========================= */}

              <div style={{ marginBottom: "20px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#334155",
                  }}
                >
                  Select Policy
                </label>

                <select
                  value={policyId}
                  onChange={(e) =>
                    setPolicyId(e.target.value)
                  }
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    border: "1px solid #d7dee8",
                    borderRadius: "8px",
                    background: "#ffffff",
                    color: "#334155",
                    fontSize: "14px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                >
                  <option value="">
                    Select Policy
                  </option>

                  {policies.map((policy) => (
                    <option
                      key={policy.id}
                      value={policy.id}
                    >
                      Policy #{policy.id}
                    </option>
                  ))}
                </select>
              </div>

              {/* =========================
                  CLAIM REASON
              ========================= */}

              <div style={{ marginBottom: "20px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#334155",
                  }}
                >
                  Claim Reason
                </label>

                <textarea
                  value={reason}
                  onChange={(e) =>
                    setReason(e.target.value)
                  }
                  placeholder="Enter claim reason"
                  rows="4"
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    border: "1px solid #d7dee8",
                    borderRadius: "8px",
                    background: "#ffffff",
                    color: "#334155",
                    fontSize: "14px",
                    outline: "none",
                    resize: "vertical",
                    boxSizing: "border-box",
                    fontFamily: "inherit",
                  }}
                />
              </div>

              {/* =========================
                  CLAIM AMOUNT
              ========================= */}

              <div style={{ marginBottom: "24px" }}>
                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#334155",
                  }}
                >
                  Claim Amount
                </label>

                <div
                  style={{
                    position: "relative",
                    width: "100%",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      left: "14px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "#64748b",
                      fontSize: "14px",
                      fontWeight: "600",
                    }}
                  >
                    ₹
                  </span>

                  <input
                    type="number"
                    value={amount}
                    onChange={(e) =>
                      setAmount(e.target.value)
                    }
                    placeholder="Enter claim amount"
                    min="0"
                    style={{
                      width: "100%",
                      padding: "12px 14px 12px 32px",
                      border: "1px solid #d7dee8",
                      borderRadius: "8px",
                      background: "#ffffff",
                      color: "#334155",
                      fontSize: "14px",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              {/* =========================
                  SUBMIT BUTTON
              ========================= */}

              <button
                type="submit"
                className="primary-btn"
                disabled={loading}
                style={{
                  minWidth: "140px",
                  padding: "11px 20px",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: loading
                    ? "not-allowed"
                    : "pointer",
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading
                  ? "Submitting..."
                  : "Submit Claim"}
              </button>
            </form>
          </div>

          {/* =========================
              MY CLAIMS
          ========================= */}

          <div className="table-container">
            <div
              style={{
                padding: "22px 22px 16px",
                borderBottom: "1px solid #eef1f5",
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontSize: "22px",
                  fontWeight: "700",
                  color: "#172033",
                }}
              >
                My Claims
              </h2>

              <p
                style={{
                  margin: "5px 0 0",
                  color: "#64748b",
                  fontSize: "14px",
                }}
              >
                Track the status of your submitted claims
              </p>
            </div>

            {claims.length === 0 ? (
              <div className="empty-state">
                <h3>No Claims Found</h3>

                <p>
                  You have not submitted any claims.
                </p>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table>
                  <thead>
                    <tr>
                      <th>Claim ID</th>
                      <th>Policy ID</th>
                      <th>Reason</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Submitted At</th>
                    </tr>
                  </thead>

                  <tbody>
                    {claims.map((claim) => (
                      <tr key={claim.id}>
                        <td>
                          <strong>
                            #{claim.id}
                          </strong>
                        </td>

                        <td>
                          #{claim.policy_id}
                        </td>

                        <td>
                          {claim.claim_reason}
                        </td>

                        <td>
                          ₹
                          {Number(
                            claim.claim_amount
                          ).toLocaleString("en-IN")}
                        </td>

                        <td>
                          {claim.status}
                        </td>

                        <td>
                          {claim.submitted_at}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </main>
      </div>
    </div>
  );
}

export default Claims;