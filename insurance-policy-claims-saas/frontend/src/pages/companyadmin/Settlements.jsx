import { useEffect, useState } from "react";
import {
  FileText,
  X,
  Download
} from "lucide-react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

function Settlements() {
  const [claims, setClaims] = useState([]);

  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedClaim, setSelectedClaim] =
    useState(null);

  const [settlement, setSettlement] =
    useState(null);

  const [showModal, setShowModal] =
    useState(false);

  const [settlementAmount, setSettlementAmount] =
    useState("");


  // ============================================================
  // FETCH CLAIMS
  // ============================================================

  const fetchClaims = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/claims/company-claims"
      );

      setClaims(response.data);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Failed to load claims"
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchClaims();
  }, []);


  // ============================================================
  // OPEN CREATE SETTLEMENT
  // ============================================================

  const openSettlementModal = (claim) => {
    setSelectedClaim(claim);

    setSettlementAmount(
      claim.claim_amount
    );

    setSettlement(null);
    setSuccess("");
    setError("");

    setShowModal(true);
  };


  // ============================================================
  // CLOSE MODAL
  // ============================================================

  const closeModal = () => {
    if (creating || downloading) {
      return;
    }

    setShowModal(false);
    setSelectedClaim(null);
    setSettlement(null);
    setSettlementAmount("");
    setSuccess("");
    setError("");
  };


  // ============================================================
  // CREATE SETTLEMENT
  // ============================================================

  const createSettlement = async (e) => {
    e.preventDefault();

    if (!selectedClaim) {
      return;
    }

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      const response = await api.post(
        "/settlements/",
        {
          claim_id: selectedClaim.id,
          settlement_amount:
            Number(settlementAmount)
        }
      );

      setSettlement(response.data);

      setSuccess(
        "Settlement created successfully"
      );

      await fetchClaims();

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Failed to create settlement"
      );
    } finally {
      setCreating(false);
    }
  };


  // ============================================================
  // GET EXISTING SETTLEMENT
  // ============================================================

  const getSettlement = async (claim) => {
    try {
      setError("");
      setSuccess("");

      const response = await api.get(
        `/settlements/claim/${claim.id}`
      );

      setSelectedClaim(claim);
      setSettlement(response.data);

      setShowModal(true);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Settlement not found"
      );
    }
  };


  // ============================================================
  // DOWNLOAD SETTLEMENT LETTER
  // ============================================================

  const downloadSettlementLetter = async () => {
    if (!settlement) {
      return;
    }

    try {
      setDownloading(true);
      setError("");

      const response = await api.get(
        `/documents/settlement/${settlement.id}`,
        {
          responseType: "blob"
        }
      );

      const blob = new Blob(
        [response.data],
        {
          type:
            response.headers["content-type"] ||
            "application/pdf"
        }
      );

      const url =
        window.URL.createObjectURL(blob);

      const link =
        document.createElement("a");

      link.href = url;

      link.download =
        `settlement-letter-${settlement.id}.pdf`;

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Failed to download settlement letter"
      );
    } finally {
      setDownloading(false);
    }
  };


  return (
    <div className="app-layout">

      <Sidebar />

      <div className="main-area">

        <Navbar />

        <main className="dashboard">

          <div className="page-heading">

            <div>
              <h1>Settlements</h1>

              <p>
                Manage approved insurance claims
              </p>
            </div>

          </div>


          {error && (
            <div className="error-box">
              {error}
            </div>
          )}


          {success && (
            <div className="success-box">
              {success}
            </div>
          )}


          <div className="table-container">

            {loading ? (

              <div className="empty-state">
                Loading claims...
              </div>

            ) : claims.length === 0 ? (

              <div className="empty-state">

                <FileText size={40} />

                <p>
                  No claims available
                </p>

              </div>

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
                        ₹{claim.claim_amount}
                      </td>

                      <td>
                        {claim.status}
                      </td>

                      <td>

                        {claim.status ===
                          "Approved" && (

                          <button
                            className="primary-btn"
                            onClick={() =>
                              openSettlementModal(
                                claim
                              )
                            }
                          >
                            Create Settlement
                          </button>

                        )}


                        {claim.status ===
                          "Settled" && (

                          <button
                            className="secondary-btn"
                            onClick={() =>
                              getSettlement(
                                claim
                              )
                            }
                          >
                            View Settlement
                          </button>

                        )}


                        {claim.status !==
                          "Approved" &&
                          claim.status !==
                          "Settled" && (

                          <span>
                            Not available
                          </span>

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


      {/* ========================================================
          SETTLEMENT MODAL
      ======================================================== */}

      {showModal &&
        selectedClaim && (

        <div className="modal-overlay">

          <div className="modal">

            <div className="modal-header">

              <div>

                <h2>
                  Settlement
                </h2>

                <p>
                  Claim #{selectedClaim.id}
                </p>

              </div>


              <button
                className="close-btn"
                onClick={closeModal}
                disabled={
                  creating ||
                  downloading
                }
              >
                <X size={20} />
              </button>

            </div>


            {settlement ? (

              <div className="claim-details">

                <div className="detail-row">

                  <span>
                    Settlement ID
                  </span>

                  <strong>
                    #{settlement.id}
                  </strong>

                </div>


                <div className="detail-row">

                  <span>
                    Claim ID
                  </span>

                  <strong>
                    #{settlement.claim_id}
                  </strong>

                </div>


                <div className="detail-row">

                  <span>
                    Settlement Amount
                  </span>

                  <strong>
                    ₹
                    {settlement.settlement_amount}
                  </strong>

                </div>


                <div className="detail-row">

                  <span>
                    Settlement Date
                  </span>

                  <strong>
                    {settlement.settlement_date}
                  </strong>

                </div>


                {/* Download Button */}

                <div className="modal-actions">

                  <button
                    className="primary-btn"
                    onClick={
                      downloadSettlementLetter
                    }
                    disabled={downloading}
                  >

                    <Download size={16} />

                    {downloading
                      ? "Downloading..."
                      : "Download Settlement Letter"}

                  </button>


                  <button
                    className="secondary-btn"
                    onClick={closeModal}
                    disabled={downloading}
                  >
                    Close
                  </button>

                </div>

              </div>

            ) : (

              <form
                onSubmit={createSettlement}
              >

                <div className="form-group">

                  <label>
                    Claim ID
                  </label>

                  <input
                    type="text"
                    value={
                      selectedClaim.id
                    }
                    disabled
                  />

                </div>


                <div className="form-group">

                  <label>
                    Settlement Amount
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={
                      settlementAmount
                    }
                    onChange={(e) =>
                      setSettlementAmount(
                        e.target.value
                      )
                    }
                    required
                  />

                </div>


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
                      : "Create Settlement"}
                  </button>

                </div>

              </form>

            )}

          </div>

        </div>

      )}

    </div>
  );
}

export default Settlements;