import { useEffect, useState } from "react";
import api from "../../api/axios";

function OfferLetters() {
  const [applications, setApplications] = useState([]);
  const [offers, setOffers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [offerForm, setOfferForm] = useState({
    application_id: "",
    salary: "",
    joining_date: "",
  });


  // =====================================================
  // LOAD DATA
  // =====================================================

  useEffect(() => {
    fetchOfferData();
  }, []);


  const fetchOfferData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        applicationsResponse,
        offersResponse,
      ] = await Promise.all([
        api.get("/job-applications/"),
        api.get("/offer-letters/"),
      ]);

      setApplications(applicationsResponse.data);
      setOffers(offersResponse.data);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load offer letter data."
      );
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // HANDLE FORM CHANGE
  // =====================================================

  const handleOfferChange = (e) => {
    const { name, value } = e.target;

    setOfferForm((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };


  // =====================================================
  // CREATE OFFER LETTER
  // =====================================================

  const handleCreateOffer = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const payload = {
        application_id: Number(
          offerForm.application_id
        ),

        salary: Number(
          offerForm.salary
        ),

        joining_date:
          offerForm.joining_date,
      };

      await api.post(
        "/offer-letters/",
        payload
      );

      setSuccess(
        "Offer letter created successfully."
      );

      setOfferForm({
        application_id: "",
        salary: "",
        joining_date: "",
      });

      await fetchOfferData();

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to create offer letter."
      );
    } finally {
      setSubmitting(false);
    }
  };


  // =====================================================
  // DOWNLOAD OFFER PDF
  // =====================================================

  const handleDownloadOffer = async (
    offerId
  ) => {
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

      const link =
        document.createElement("a");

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
        err.response?.data?.detail ||
          "Failed to download offer letter."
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
  // COMPLETED INTERVIEW APPLICATIONS
  // =====================================================

  const completedApplications =
    applications.filter(
      (application) =>
        application.status?.toLowerCase() ===
        "interview completed"
    );


  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="dashboard-page">

      {/* PAGE HEADER */}

      <div className="page-header">
        <div>
          <h1>Offer Letters</h1>

          <p>
            Create and manage candidate offer letters.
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
          <h3>Offer Sent</h3>
          <p>
            {
              offers.filter(
                (offer) =>
                  offer.status?.toLowerCase() ===
                  "offer sent"
              ).length
            }
          </p>
        </div>

        <div className="stat-card">
          <h3>Accepted</h3>
          <p>
            {
              offers.filter(
                (offer) =>
                  offer.status?.toLowerCase() ===
                  "offer accepted"
              ).length
            }
          </p>
        </div>

        <div className="stat-card">
          <h3>Declined</h3>
          <p>
            {
              offers.filter(
                (offer) =>
                  offer.status?.toLowerCase() ===
                  "offer declined"
              ).length
            }
          </p>
        </div>

      </div>


      {/* CREATE OFFER LETTER */}

      <h2 className="section-title">
        Create Offer Letter
      </h2>

      <div className="job-form-card">

        <form onSubmit={handleCreateOffer}>

          <div className="form-grid">

            <div className="form-group">
              <label>
                Completed Interview Application
              </label>

              <select
                name="application_id"
                value={offerForm.application_id}
                onChange={handleOfferChange}
                required
              >
                <option value="">
                  Select application
                </option>

                {completedApplications.map(
                  (application) => (
                    <option
                      key={application.id}
                      value={application.id}
                    >
                      Application #{application.id}
                      {" - "}
                      Candidate #{application.candidate_id}
                      {" - "}
                      Job #{application.job_id}
                    </option>
                  )
                )}

              </select>
            </div>


            <div className="form-group">
              <label>Salary</label>

              <input
                type="number"
                name="salary"
                value={offerForm.salary}
                onChange={handleOfferChange}
                placeholder="60000"
                min="1"
                required
              />
            </div>


            <div className="form-group">
              <label>Joining Date</label>

              <input
                type="date"
                name="joining_date"
                value={offerForm.joining_date}
                onChange={handleOfferChange}
                required
              />
            </div>

          </div>


          <button
            type="submit"
            className="primary-button"
            disabled={submitting}
          >
            {submitting
              ? "Creating..."
              : "Create Offer Letter"}
          </button>

        </form>

      </div>


      {/* MANAGE OFFER LETTERS */}

      <h2 className="section-title">
        Manage Offer Letters
      </h2>

      {loading ? (
        <div className="info-card">
          <p>Loading offer letters...</p>
        </div>
      ) : offers.length > 0 ? (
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
              </tr>
            </thead>

            <tbody>

              {offers.map((offer) => (
                <tr key={offer.id}>

                  <td>
                    #{offer.id}
                  </td>

                  <td>
                    #{offer.application_id}
                  </td>

                  <td>
                    ₹{offer.salary}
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

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      ) : (
        <div className="info-card">
          <p>No offer letters found.</p>
        </div>
      )}

    </div>
  );
}

export default OfferLetters;