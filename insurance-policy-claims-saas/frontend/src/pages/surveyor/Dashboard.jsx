import { useEffect, useState } from "react";

import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";

function Dashboard() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============================================================
  // SUBMIT REPORT MODAL
  // ============================================================

  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState(null);

  const [reportUrl, setReportUrl] = useState("");
  const [recommendation, setRecommendation] = useState("");

  const [submittingReport, setSubmittingReport] = useState(false);

  // ============================================================
  // VIEW REPORT
  // ============================================================

  const [viewReportUrl, setViewReportUrl] = useState("");

  // ============================================================
  // GET ASSIGNED CLAIMS
  // ============================================================

  const getClaims = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://127.0.0.1:8000/surveys/assigned-claims",
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(
          data?.detail || "Failed to load assigned claims"
        );
      }

      const data = await response.json();

      setClaims(data);
    } catch (err) {
      console.log(err);

      setError(
        err.message || "Failed to load assigned claims"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getClaims();
  }, []);

  // ============================================================
  // VIEW EVIDENCE
  // ============================================================

  const viewEvidence = (url) => {
    if (!url) {
      setError("Evidence not available");
      return;
    }

    window.open(url, "_blank");
  };

  // ============================================================
  // OPEN SUBMIT REPORT MODAL
  // ============================================================

  const openReportModal = (claim) => {
    setSelectedClaim(claim);

    setReportUrl("");
    setRecommendation("");

    setError("");

    setShowReportModal(true);
  };

  // ============================================================
  // CLOSE SUBMIT REPORT MODAL
  // ============================================================

  const closeReportModal = () => {
    if (submittingReport) {
      return;
    }

    setShowReportModal(false);
    setSelectedClaim(null);

    setReportUrl("");
    setRecommendation("");
  };

  // ============================================================
  // SUBMIT SURVEY REPORT
  // ============================================================

  const submitReport = async () => {
    if (!selectedClaim) {
      return;
    }

    // ----------------------------------------------------------
    // VALIDATION
    // ----------------------------------------------------------

    if (!reportUrl.trim()) {
      setError(
        "Please enter the inspection report URL"
      );
      return;
    }

    if (!recommendation) {
      setError(
        "Please select a recommendation"
      );
      return;
    }

    try {
      setSubmittingReport(true);
      setError("");

      const token = localStorage.getItem("token");

      // --------------------------------------------------------
      // POST SURVEY REPORT
      // --------------------------------------------------------

      const response = await fetch(
        "http://127.0.0.1:8000/surveys/report",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            claim_id: selectedClaim.id,
            report_url: reportUrl.trim(),
            recommendation: recommendation,
          }),
        }
      );

      const data = await response.json().catch(
        () => null
      );

      if (!response.ok) {
        throw new Error(
          data?.detail ||
            "Failed to submit survey report"
        );
      }

      // --------------------------------------------------------
      // UPDATE CLAIM LOCALLY
      // --------------------------------------------------------

      setClaims((previousClaims) =>
        previousClaims.map((claim) =>
          claim.id === selectedClaim.id
            ? {
                ...claim,
                status: "Under Review",
                report_url:
                  data?.report_url ||
                  reportUrl.trim(),
                recommendation:
                  data?.recommendation ||
                  recommendation,
              }
            : claim
        )
      );

      // --------------------------------------------------------
      // CLOSE MODAL
      // --------------------------------------------------------

      setShowReportModal(false);

      setSelectedClaim(null);

      setReportUrl("");

      setRecommendation("");

      // --------------------------------------------------------
      // REFRESH FROM BACKEND
      // --------------------------------------------------------

      await getClaims();

    } catch (err) {
      console.log(err);

      setError(
        err.message ||
          "Failed to submit survey report"
      );
    } finally {
      setSubmittingReport(false);
    }
  };

  // ============================================================
  // VIEW REPORT
  // ============================================================

  const viewReport = (claim) => {
    if (!claim.report_url) {
      setError(
        "Survey report is not available"
      );
      return;
    }

    window.open(
      claim.report_url,
      "_blank"
    );
  };

  // ============================================================
  // PAGE
  // ============================================================

  return (
    <div className="app-layout">

      <Sidebar />

      <div className="main-area">

        <Navbar />

        <main className="dashboard">

          {/* ================================================== */}
          {/* HEADING */}
          {/* ================================================== */}

          <div className="page-heading">

            <div>

              <h1>
                Surveyor Dashboard
              </h1>

              <p>
                View and manage your assigned claims
              </p>

            </div>

          </div>

          {/* ================================================== */}
          {/* ERROR */}
          {/* ================================================== */}

          {error && (

            <div className="error-box">

              {error}

            </div>

          )}

          {/* ================================================== */}
          {/* LOADING */}
          {/* ================================================== */}

          {loading ? (

            <div className="empty-state">

              <p>
                Loading assigned claims...
              </p>

            </div>

          ) : claims.length === 0 ? (

            <div className="empty-state">

              <h3>
                No Assigned Claims
              </h3>

              <p>
                No claims have been assigned to you.
              </p>

            </div>

          ) : (

            <div className="table-container">

              <h2>
                Assigned Claims
              </h2>

              <table>

                <thead>

                  <tr>

                    <th>
                      Claim ID
                    </th>

                    <th>
                      Customer ID
                    </th>

                    <th>
                      Claim Reason
                    </th>

                    <th>
                      Claim Amount
                    </th>

                    <th>
                      Status
                    </th>

                    <th>
                      Submitted At
                    </th>

                    <th>
                      Action
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {claims.map((claim) => (

                    <tr key={claim.id}>

                      <td>
                        #{claim.id}
                      </td>

                      <td>
                        #{claim.customer_id}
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
                        <span
                          className={
                            claim.status ===
                            "Survey Assigned"
                              ? "claim-status survey-assigned"
                              : claim.status ===
                                "Under Review"
                              ? "claim-status under-review"
                              : claim.status ===
                                "Approved"
                              ? "claim-status approved"
                              : claim.status ===
                                "Rejected"
                              ? "claim-status rejected"
                              : "claim-status"
                          }
                        >
                          {claim.status}
                        </span>
                      </td>

                      <td>
                        {claim.submitted_at
                          ? new Date(
                              claim.submitted_at
                            ).toLocaleString()
                          : "-"}
                      </td>

                      <td>

                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap",
                          }}
                        >

                          {/* ============================== */}
                          {/* EVIDENCE */}
                          {/* ============================== */}

                          <button
                            className="secondary-btn"
                            onClick={() =>
                              viewEvidence(
                                claim.evidence_url
                              )
                            }
                          >
                            Evidence
                          </button>

                          {/* ============================== */}
                          {/* SUBMIT REPORT */}
                          {/* ============================== */}

                          {claim.status ===
                            "Survey Assigned" && (

                            <button
                              className="primary-btn"
                              onClick={() =>
                                openReportModal(
                                  claim
                                )
                              }
                            >
                              Submit Report
                            </button>

                          )}

                          {/* ============================== */}
                          {/* VIEW REPORT */}
                          {/* ============================== */}

                          {claim.report_url && (

                            <button
                              className="secondary-btn"
                              onClick={() =>
                                viewReport(
                                  claim
                                )
                              }
                            >
                              View Report
                            </button>

                          )}

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </main>

      </div>

      {/* ====================================================== */}
      {/* SUBMIT REPORT MODAL */}
      {/* ====================================================== */}

      {showReportModal &&
        selectedClaim && (

          <div className="modal-overlay">

            <div className="modal">

              {/* ============================================ */}
              {/* MODAL HEADER */}
              {/* ============================================ */}

              <div className="modal-header">

                <div>

                  <h2>
                    Submit Survey Report
                  </h2>

                  <p>
                    Claim #{selectedClaim.id}
                  </p>

                </div>

                <button
                  className="close-btn"
                  onClick={
                    closeReportModal
                  }
                  disabled={
                    submittingReport
                  }
                >
                  ×
                </button>

              </div>

              {/* ============================================ */}
              {/* CLAIM DETAILS */}
              {/* ============================================ */}

              <div className="claim-details">

                <div className="detail-row">

                  <span>
                    Claim ID
                  </span>

                  <strong>
                    #{selectedClaim.id}
                  </strong>

                </div>

                <div className="detail-row">

                  <span>
                    Customer ID
                  </span>

                  <strong>
                    #{selectedClaim.customer_id}
                  </strong>

                </div>

                <div className="detail-row">

                  <span>
                    Claim Reason
                  </span>

                  <strong>
                    {selectedClaim.claim_reason}
                  </strong>

                </div>

                <div className="detail-row">

                  <span>
                    Claim Amount
                  </span>

                  <strong>
                    ₹
                    {Number(
                      selectedClaim.claim_amount
                    ).toLocaleString(
                      "en-IN"
                    )}
                  </strong>

                </div>

              </div>

              {/* ============================================ */}
              {/* REPORT URL */}
              {/* ============================================ */}

              <div
                style={{
                  marginTop: "20px",
                }}
              >

                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: "600",
                  }}
                >
                  Inspection Report URL
                </label>

                <input
                  type="url"
                  value={reportUrl}
                  onChange={(e) =>
                    setReportUrl(
                      e.target.value
                    )
                  }
                  placeholder="https://res.cloudinary.com/..."
                  disabled={
                    submittingReport
                  }
                  style={{
                    width: "100%",
                    padding: "12px",
                    border:
                      "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    boxSizing:
                      "border-box",
                  }}
                />

                <p
                  style={{
                    fontSize: "12px",
                    color: "#6b7280",
                    marginTop: "6px",
                  }}
                >
                  Enter the uploaded inspection
                  report URL.
                </p>

              </div>

              {/* ============================================ */}
              {/* RECOMMENDATION */}
              {/* ============================================ */}

              <div
                style={{
                  marginTop: "18px",
                }}
              >

                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: "600",
                  }}
                >
                  Recommendation
                </label>

                <select
                  value={recommendation}
                  onChange={(e) =>
                    setRecommendation(
                      e.target.value
                    )
                  }
                  disabled={
                    submittingReport
                  }
                  style={{
                    width: "100%",
                    padding: "12px",
                    border:
                      "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "14px",
                    background: "white",
                  }}
                >

                  <option value="">
                    Select Recommendation
                  </option>

                  <option value="Approved">
                    Approved
                  </option>

                  <option value="Rejected">
                    Rejected
                  </option>

                </select>

              </div>

              {/* ============================================ */}
              {/* MODAL ACTIONS */}
              {/* ============================================ */}

              <div
                className="modal-actions"
                style={{
                  marginTop: "24px",
                }}
              >

                <button
                  className="secondary-btn"
                  onClick={
                    closeReportModal
                  }
                  disabled={
                    submittingReport
                  }
                >
                  Cancel
                </button>

                <button
                  className="primary-btn"
                  onClick={
                    submitReport
                  }
                  disabled={
                    submittingReport
                  }
                >
                  {submittingReport
                    ? "Submitting..."
                    : "Submit Report"}
                </button>

              </div>

            </div>

          </div>

        )}

    </div>
  );
}

export default Dashboard;