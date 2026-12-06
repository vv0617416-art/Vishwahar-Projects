import { useEffect, useState } from "react";
import {
  FileText,
  Search,
  Filter,
  Eye,
  X,
  UserCheck
} from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

function Claims() {
  const [claims, setClaims] = useState([]);
  const [surveyors, setSurveyors] = useState([]);

  const [selectedClaim, setSelectedClaim] = useState(null);
  const [surveyReport, setSurveyReport] = useState(null);

  const [loading, setLoading] = useState(false);
  const [surveyorsLoading, setSurveyorsLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [assignModal, setAssignModal] = useState(false);
  const [assignClaim, setAssignClaim] = useState(null);
  const [selectedSurveyor, setSelectedSurveyor] = useState("");

  // ============================================================
  // FETCH COMPANY CLAIMS
  // ============================================================

  const fetchClaims = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/claims/company-claims"
      );

      setClaims(response.data);
    } catch (error) {
      setError(
        error.response?.data?.detail ||
          "Failed to load claims"
      );
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // FETCH SURVEYORS
  // ============================================================

  const fetchSurveyors = async () => {
    try {
      setSurveyorsLoading(true);

      /*
       * This endpoint should return surveyors belonging
       * to the current company.
       *
       * Expected response:
       *
       * [
       *   {
       *     id: 5,
       *     full_name: "Surveyor Name",
       *     email: "surveyor@gmail.com"
       *   }
       * ]
       */

      const response = await api.get(
        "/users/surveyors"
      );

      setSurveyors(response.data);
    } catch (error) {
      setError(
        error.response?.data?.detail ||
          "Failed to load surveyors"
      );
    } finally {
      setSurveyorsLoading(false);
    }
  };

  // ============================================================
  // INITIAL LOAD
  // ============================================================

  useEffect(() => {
    fetchClaims();
    fetchSurveyors();
  }, []);

  // ============================================================
  // VIEW CLAIM
  // ============================================================

  const viewClaim = async (claim) => {
    setSelectedClaim(claim);
    setSurveyReport(null);
    setError("");

    try {
      setReportLoading(true);

      const response = await api.get(
        `/surveys/report/${claim.id}`
      );

      setSurveyReport(response.data);
    } catch (error) {
      if (error.response?.status !== 404) {
        setError(
          error.response?.data?.detail ||
            "Failed to load survey report"
        );
      }
    } finally {
      setReportLoading(false);
    }
  };

  // ============================================================
  // OPEN ASSIGN SURVEYOR MODAL
  // ============================================================

  const openAssignModal = (claim) => {
    setAssignClaim(claim);
    setSelectedSurveyor("");
    setError("");
    setAssignModal(true);
  };

  // ============================================================
  // ASSIGN SURVEYOR
  // ============================================================

  const assignSurveyor = async () => {
    if (!selectedSurveyor) {
      setError("Please select a surveyor");
      return;
    }

    if (!assignClaim) {
      return;
    }

    try {
      setAssigning(true);
      setError("");

      await api.post(
        "/surveys/assign",
        {
          claim_id: assignClaim.id,
          surveyor_id: Number(selectedSurveyor)
        }
      );

      setAssignModal(false);
      setAssignClaim(null);
      setSelectedSurveyor("");

      await fetchClaims();
    } catch (error) {
      setError(
        error.response?.data?.detail ||
          "Failed to assign surveyor"
      );
    } finally {
      setAssigning(false);
    }
  };

  // ============================================================
  // REVIEW CLAIM
  // ============================================================

  const reviewClaim = async (
    claimId,
    status
  ) => {
    try {
      setReviewing(true);
      setError("");

      await api.put(
        `/claims/${claimId}/review`,
        {
          status
        }
      );

      setSelectedClaim(null);
      setSurveyReport(null);

      await fetchClaims();
    } catch (error) {
      setError(
        error.response?.data?.detail ||
          "Failed to review claim"
      );
    } finally {
      setReviewing(false);
    }
  };

  // ============================================================
  // FILTER CLAIMS
  // ============================================================

  const filteredClaims = claims.filter(
    (claim) => {
      const text = search.toLowerCase();

      const matchesSearch =
        String(claim.id).includes(text) ||
        String(claim.customer_id).includes(text) ||
        claim.claim_reason
          ?.toLowerCase()
          .includes(text);

      const matchesStatus =
        statusFilter === "all" ||
        claim.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus
      );
    }
  );

  // ============================================================
  // STATUS CLASS
  // ============================================================

  const getStatusClass = (status) => {
    switch (status) {
      case "Submitted":
        return "claim-status submitted";

      case "Under Review":
        return "claim-status under-review";

      case "Survey Assigned":
        return "claim-status survey-assigned";

      case "Approved":
        return "claim-status approved";

      case "Rejected":
        return "claim-status rejected";

      case "Settled":
        return "claim-status settled";

      default:
        return "claim-status";
    }
  };

  return (
    <div className="app-layout">

      <Sidebar />

      <div className="main-area">

        <Navbar />

        <main className="dashboard">

          {/* ================================================== */}
          {/* PAGE HEADING */}
          {/* ================================================== */}

          <div className="page-heading">

            <div>

              <h1>Claims</h1>

              <p>
                Manage insurance claims from your company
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
          {/* FILTER BAR */}
          {/* ================================================== */}

          <div className="users-filter-bar">

            <div className="search-box">

              <Search size={18} />

              <input
                type="text"
                placeholder="Search claim ID, customer ID or reason..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

            </div>

            <div className="role-filter">

              <Filter size={18} />

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(
                    e.target.value
                  )
                }
              >

                <option value="all">
                  All Status
                </option>

                <option value="Submitted">
                  Submitted
                </option>

                <option value="Under Review">
                  Under Review
                </option>

                <option value="Survey Assigned">
                  Survey Assigned
                </option>

                <option value="Approved">
                  Approved
                </option>

                <option value="Rejected">
                  Rejected
                </option>

                <option value="Settled">
                  Settled
                </option>

              </select>

            </div>

          </div>

          {/* ================================================== */}
          {/* CLAIM TABLE */}
          {/* ================================================== */}

          <div className="table-container">

            {loading ? (

              <div className="empty-state">
                Loading claims...
              </div>

            ) : filteredClaims.length === 0 ? (

              <div className="empty-state">

                <FileText size={40} />

                <p>
                  No claims found
                </p>

              </div>

            ) : (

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

                  {filteredClaims.map(
                    (claim) => (

                      <tr key={claim.id}>

                        <td>
                          <strong>
                            #{claim.id}
                          </strong>
                        </td>

                        <td>
                          #{claim.customer_id}
                        </td>

                        <td>
                          {claim.claim_reason}
                        </td>

                        <td>
                          ₹{claim.claim_amount}
                        </td>

                        <td>

                          <span
                            className={getStatusClass(
                              claim.status
                            )}
                          >
                            {claim.status}
                          </span>

                        </td>

                        <td>

                          {claim.submitted_at
                            ? new Date(
                                claim.submitted_at
                              ).toLocaleDateString()
                            : "-"}

                        </td>

                        <td>

                          <div className="claim-actions">

                            {/* VIEW */}
                            <button
                              className="icon-btn"
                              onClick={() =>
                                viewClaim(
                                  claim
                                )
                              }
                              title="View Claim"
                            >
                              <Eye
                                size={17}
                              />
                            </button>

                            {/* ASSIGN SURVEYOR */}
                            {(claim.status ===
                              "Submitted" ||
                              claim.status ===
                                "Under Review") && (

                              <button
                                className="approve-btn"
                                onClick={() =>
                                  openAssignModal(
                                    claim
                                  )
                                }
                                title="Assign Surveyor"
                              >
                                <UserCheck
                                  size={16}
                                />

                                Assign Surveyor
                              </button>

                            )}

                            {/* APPROVE / REJECT */}

                            {claim.status ===
                              "Under Review" && (

                              <>

                                <button
                                  className="approve-btn"
                                  onClick={() =>
                                    reviewClaim(
                                      claim.id,
                                      "Approved"
                                    )
                                  }
                                  disabled={
                                    reviewing
                                  }
                                >
                                  {reviewing
                                    ? "..."
                                    : "Approve"}
                                </button>

                                <button
                                  className="reject-btn"
                                  onClick={() =>
                                    reviewClaim(
                                      claim.id,
                                      "Rejected"
                                    )
                                  }
                                  disabled={
                                    reviewing
                                  }
                                >
                                  {reviewing
                                    ? "..."
                                    : "Reject"}
                                </button>

                              </>

                            )}

                          </div>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            )}

          </div>

        </main>

      </div>

      {/* ====================================================== */}
      {/* VIEW CLAIM MODAL */}
      {/* ====================================================== */}

      {selectedClaim && (

        <div className="modal-overlay">

          <div className="modal">

            <div className="modal-header">

              <div>

                <h2>
                  Claim #{selectedClaim.id}
                </h2>

                <p>
                  Claim details
                </p>

              </div>

              <button
                className="close-btn"
                onClick={() => {
                  setSelectedClaim(null);
                  setSurveyReport(null);
                }}
                disabled={reviewing}
              >
                <X size={20} />
              </button>

            </div>

            <div className="claim-details">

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
                  ₹{selectedClaim.claim_amount}
                </strong>

              </div>

              <div className="detail-row">

                <span>
                  Status
                </span>

                <span
                  className={getStatusClass(
                    selectedClaim.status
                  )}
                >
                  {selectedClaim.status}
                </span>

              </div>

              <div className="detail-row">

                <span>
                  Submitted At
                </span>

                <strong>

                  {selectedClaim.submitted_at
                    ? new Date(
                        selectedClaim.submitted_at
                      ).toLocaleString()
                    : "-"}

                </strong>

              </div>

              <div className="detail-row">

                <span>
                  Survey Report
                </span>

                {reportLoading ? (

                  <strong>
                    Loading...
                  </strong>

                ) : surveyReport ? (

                  <div>

                    <a
                      href={
                        surveyReport.report_url
                      }
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Report
                    </a>

                    <p>
                      Recommendation:{" "}
                      {
                        surveyReport.recommendation
                      }
                    </p>

                  </div>

                ) : (

                  <strong>
                    No report uploaded
                  </strong>

                )}

              </div>

            </div>

            {/* REVIEW BUTTONS */}

            {selectedClaim.status ===
              "Under Review" && (

              <div className="claim-modal-actions">

                <button
                  className="approve-btn"
                  onClick={() =>
                    reviewClaim(
                      selectedClaim.id,
                      "Approved"
                    )
                  }
                  disabled={reviewing}
                >
                  {reviewing
                    ? "Processing..."
                    : "Approve Claim"}
                </button>

                <button
                  className="reject-btn"
                  onClick={() =>
                    reviewClaim(
                      selectedClaim.id,
                      "Rejected"
                    )
                  }
                  disabled={reviewing}
                >
                  {reviewing
                    ? "Processing..."
                    : "Reject Claim"}
                </button>

              </div>

            )}

            <div className="modal-actions">

              <button
                className="secondary-btn"
                onClick={() => {
                  setSelectedClaim(null);
                  setSurveyReport(null);
                }}
                disabled={reviewing}
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

      {/* ====================================================== */}
      {/* ASSIGN SURVEYOR MODAL */}
      {/* ====================================================== */}

      {assignModal && assignClaim && (

        <div className="modal-overlay">

          <div className="modal">

            <div className="modal-header">

              <div>

                <h2>
                  Assign Surveyor
                </h2>

                <p>
                  Claim #{assignClaim.id}
                </p>

              </div>

              <button
                className="close-btn"
                onClick={() => {
                  setAssignModal(false);
                  setAssignClaim(null);
                  setSelectedSurveyor("");
                }}
                disabled={assigning}
              >
                <X size={20} />
              </button>

            </div>

            <div className="claim-details">

              <div className="detail-row">

                <span>
                  Claim ID
                </span>

                <strong>
                  #{assignClaim.id}
                </strong>

              </div>

              <div className="detail-row">

                <span>
                  Customer ID
                </span>

                <strong>
                  #{assignClaim.customer_id}
                </strong>

              </div>

              <div className="detail-row">

                <span>
                  Claim Amount
                </span>

                <strong>
                  ₹{assignClaim.claim_amount}
                </strong>

              </div>

              <div
                style={{
                  marginTop: "20px"
                }}
              >

                <label
                  style={{
                    display: "block",
                    marginBottom: "8px",
                    fontWeight: "600"
                  }}
                >
                  Select Surveyor
                </label>

                <select
                  value={selectedSurveyor}
                  onChange={(e) =>
                    setSelectedSurveyor(
                      e.target.value
                    )
                  }
                  disabled={
                    assigning ||
                    surveyorsLoading
                  }
                  style={{
                    width: "100%",
                    padding: "12px",
                    borderRadius: "8px",
                    border:
                      "1px solid #ddd",
                    fontSize: "14px"
                  }}
                >

                  <option value="">
                    {surveyorsLoading
                      ? "Loading surveyors..."
                      : "Select Surveyor"}
                  </option>

                  {surveyors.map(
                    (surveyor) => (

                      <option
                        key={surveyor.id}
                        value={surveyor.id}
                      >
                        {surveyor.full_name}
                        {" - "}
                        {surveyor.email}
                      </option>

                    )
                  )}

                </select>

                {!surveyorsLoading &&
                  surveyors.length === 0 && (

                    <p
                      style={{
                        marginTop: "10px",
                        color: "#dc2626"
                      }}
                    >
                      No surveyors found for your
                      company.
                    </p>

                  )}

              </div>

            </div>

            <div className="claim-modal-actions">

              <button
                className="secondary-btn"
                onClick={() => {
                  setAssignModal(false);
                  setAssignClaim(null);
                  setSelectedSurveyor("");
                }}
                disabled={assigning}
              >
                Cancel
              </button>

              <button
                className="approve-btn"
                onClick={assignSurveyor}
                disabled={
                  assigning ||
                  !selectedSurveyor
                }
              >
                {assigning
                  ? "Assigning..."
                  : "Assign Surveyor"}
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Claims;