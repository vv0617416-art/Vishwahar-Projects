import { useEffect, useState } from "react";
import api from "../../api/axios";

function MyOffers() {
  const [offers, setOffers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionOfferId, setActionOfferId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  // =====================================================
  // LOAD MY OFFERS
  // =====================================================

  useEffect(() => {
    fetchMyOffers();
  }, []);


  const fetchMyOffers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/offer-letters/my-offers"
      );

      setOffers(response.data);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load your offer letters."
      );
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // ACCEPT OFFER
  // =====================================================

  const handleAcceptOffer = async (offerId) => {
    const confirmed = window.confirm(
      "Are you sure you want to accept this offer?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionOfferId(offerId);
      setError("");
      setSuccess("");

      await api.put(
        `/offer-letters/${offerId}/accept`
      );

      setSuccess(
        "Offer accepted successfully."
      );

      await fetchMyOffers();

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to accept the offer."
      );
    } finally {
      setActionOfferId(null);
    }
  };


  // =====================================================
  // DECLINE OFFER
  // =====================================================

  const handleDeclineOffer = async (offerId) => {
    const confirmed = window.confirm(
      "Are you sure you want to decline this offer?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionOfferId(offerId);
      setError("");
      setSuccess("");

      await api.put(
        `/offer-letters/${offerId}/decline`
      );

      setSuccess(
        "Offer declined successfully."
      );

      await fetchMyOffers();

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to decline the offer."
      );
    } finally {
      setActionOfferId(null);
    }
  };


  // =====================================================
  // DOWNLOAD PDF
  // =====================================================

  const handleDownloadOffer = async (offerId) => {
    try {
      setError("");

      const response = await api.get(
        `/offer-letters/${offerId}/download`,
        {
          responseType: "blob",
        }
      );

      const fileURL =
        window.URL.createObjectURL(
          new Blob([response.data], {
            type: "application/pdf",
          })
        );

      const link = document.createElement("a");

      link.href = fileURL;

      link.setAttribute(
        "download",
        `offer_letter_${offerId}.pdf`
      );

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(fileURL);

    } catch (err) {
      console.error(err);

      setError(
        "Failed to download offer letter PDF."
      );
    }
  };


  // =====================================================
  // STATUS CLASS
  // =====================================================

  const getStatusClass = (offerStatus) => {
    const currentStatus =
      offerStatus?.toLowerCase();

    if (
      currentStatus === "offer accepted" ||
      currentStatus === "accepted"
    ) {
      return "status-success";
    }

    if (
      currentStatus === "offer declined" ||
      currentStatus === "declined"
    ) {
      return "status-rejected";
    }

    return "status-pending";
  };


  // =====================================================
  // COUNTS
  // =====================================================

  const pendingOffers = offers.filter(
    (offer) =>
      offer.status?.toLowerCase() ===
      "offer sent"
  ).length;

  const acceptedOffers = offers.filter(
    (offer) =>
      offer.status?.toLowerCase() ===
      "offer accepted"
  ).length;

  const declinedOffers = offers.filter(
    (offer) =>
      offer.status?.toLowerCase() ===
      "offer declined"
  ).length;


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="info-card">
          <p>Loading your offer letters...</p>
        </div>
      </div>
    );
  }


  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="dashboard-page">

      {/* PAGE HEADER */}

      <div className="page-header">
        <div>
          <h1>My Offers</h1>

          <p>
            View, download and respond to your job offers.
          </p>
        </div>
      </div>


      {/* MESSAGES */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          {success}
        </div>
      )}


      {/* SUMMARY CARDS */}

      <div className="stats-grid">

        <div className="stat-card">
          <h3>Total Offers</h3>
          <p>{offers.length}</p>
        </div>

        <div className="stat-card">
          <h3>Pending</h3>
          <p>{pendingOffers}</p>
        </div>

        <div className="stat-card">
          <h3>Accepted</h3>
          <p>{acceptedOffers}</p>
        </div>

        <div className="stat-card">
          <h3>Declined</h3>
          <p>{declinedOffers}</p>
        </div>

      </div>


      {/* OFFERS TABLE */}

      <h2 className="section-title">
        Offer History
      </h2>

      {offers.length > 0 ? (
        <div className="table-container">

          <table className="data-table">

            <thead>
              <tr>
                <th>Offer ID</th>
                <th>Application ID</th>
                <th>Salary</th>
                <th>Joining Date</th>
                <th>Status</th>
                <th>PDF</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {offers.map((offer) => {
                const isPending =
                  offer.status?.toLowerCase() ===
                  "offer sent";

                const isProcessing =
                  actionOfferId === offer.id;

                return (
                  <tr key={offer.id}>

                    <td>
                      #{offer.id}
                    </td>

                    <td>
                      #{offer.application_id}
                    </td>

                    <td>
                      ₹{Number(
                        offer.salary
                      ).toLocaleString("en-IN")}
                    </td>

                    <td>
                      {offer.joining_date || "-"}
                    </td>

                    <td>
                      <span
                        className={`status-badge ${getStatusClass(
                          offer.status
                        )}`}
                      >
                        {offer.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="download-button"
                        onClick={() =>
                          handleDownloadOffer(
                            offer.id
                          )
                        }
                      >
                        Download PDF
                      </button>
                    </td>

                    <td>
                      {isPending ? (
                        <div className="action-buttons">

                          <button
                            className="shortlist-button"
                            onClick={() =>
                              handleAcceptOffer(
                                offer.id
                              )
                            }
                            disabled={isProcessing}
                          >
                            {isProcessing
                              ? "Processing..."
                              : "Accept"}
                          </button>

                          <button
                            className="reject-button"
                            onClick={() =>
                              handleDeclineOffer(
                                offer.id
                              )
                            }
                            disabled={isProcessing}
                          >
                            Decline
                          </button>

                        </div>
                      ) : (
                        "-"
                      )}
                    </td>

                  </tr>
                );
              })}

            </tbody>

          </table>

        </div>
      ) : (
        <div className="info-card">
          <p>
            You have not received any offer letters yet.
          </p>
        </div>
      )}

    </div>
  );
}

export default MyOffers;