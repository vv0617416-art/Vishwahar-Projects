import { useEffect, useState } from "react";
import { Search, Filter, UserPlus, X } from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

function Surveys() {
  const [claims, setClaims] = useState([]);
  const [surveyors, setSurveyors] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [surveyorId, setSurveyorId] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);

      const [claimsRes, usersRes] = await Promise.all([
        api.get("/claims/company-claims"),
        api.get("/users/company-users")
      ]);

      setClaims(claimsRes.data);
      setSurveyors(
        usersRes.data.filter((user) => user.role === "surveyor")
      );
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const assignSurveyor = async (e) => {
    e.preventDefault();

    if (!surveyorId) return;

    try {
      await api.post("/surveys/assign", {
        claim_id: selectedClaim.id,
        surveyor_id: Number(surveyorId)
      });

      setShowModal(false);
      setSelectedClaim(null);
      setSurveyorId("");
      fetchData();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to assign surveyor"
      );
    }
  };

  const filteredClaims = claims.filter((claim) => {
    const text = search.toLowerCase();

    return (
      (String(claim.id).includes(text) ||
        String(claim.customer_id).includes(text) ||
        claim.claim_reason?.toLowerCase().includes(text)) &&
      (statusFilter === "all" ||
        claim.status === statusFilter)
    );
  });

  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-area">
        <Navbar />

        <main className="dashboard">
          <div className="page-heading">
            <div>
              <h1>Surveys</h1>
              <p>Assign surveyors to insurance claims</p>
            </div>
          </div>

          {error && <div className="error-box">{error}</div>}

          <div className="users-filter-bar">
            <div className="search-box">
              <Search size={18} />
              <input
                placeholder="Search claim ID, customer ID or reason..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="role-filter">
              <Filter size={18} />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="Submitted">Submitted</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Settled">Settled</option>
              </select>
            </div>
          </div>

          <div className="table-container">
            {loading ? (
              <div className="empty-state">Loading claims...</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Claim ID</th>
                    <th>Customer ID</th>
                    <th>Claim Reason</th>
                    <th>Claim Amount</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredClaims.map((claim) => (
                    <tr key={claim.id}>
                      <td>#{claim.id}</td>
                      <td>#{claim.customer_id}</td>
                      <td>{claim.claim_reason}</td>
                      <td>₹{claim.claim_amount}</td>
                      <td>{claim.status}</td>

                      <td>
                        {claim.status === "Submitted" ? (
                          <button
                            className="primary-btn"
                            onClick={() => {
                              setSelectedClaim(claim);
                              setShowModal(true);
                              setSurveyorId("");
                            }}
                          >
                            <UserPlus size={16} />
                            Assign Surveyor
                          </button>
                        ) : (
                          <span>No action</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </main>
      </div>

      {showModal && selectedClaim && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h2>Assign Surveyor</h2>
                <p>Claim #{selectedClaim.id}</p>
              </div>

              <button
                className="close-btn"
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={assignSurveyor}>
              <div className="form-group">
                <label>Select Surveyor</label>

                <select
                  value={surveyorId}
                  onChange={(e) => setSurveyorId(e.target.value)}
                  required
                >
                  <option value="">Select Surveyor</option>

                  {surveyors.map((surveyor) => (
                    <option
                      key={surveyor.id}
                      value={surveyor.id}
                    >
                      {surveyor.full_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                >
                  Assign Surveyor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Surveys;