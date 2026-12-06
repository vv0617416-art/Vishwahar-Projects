import { useEffect, useState } from "react";
import api from "../../api/axios";

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  // =====================================================
  // LOAD APPLICATIONS
  // =====================================================

  useEffect(() => {
    fetchApplications();
  }, []);


  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/job-applications/"
      );

      setApplications(response.data);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load job applications."
      );
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // UPDATE APPLICATION STATUS
  // =====================================================

  const handleApplicationStatus = async (
    applicationId,
    newStatus
  ) => {
    try {
      setError("");
      setSuccess("");

      await api.put(
        `/job-applications/${applicationId}`,
        {
          status: newStatus,
        }
      );

      setSuccess(
        `Application updated to ${newStatus} successfully.`
      );

      await fetchApplications();

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to update application status."
      );
    }
  };


  // =====================================================
  // STATUS CLASS
  // =====================================================

  const getStatusClass = (applicationStatus) => {
    const currentStatus =
      applicationStatus?.toLowerCase();

    if (
      currentStatus === "shortlisted" ||
      currentStatus === "offer accepted"
    ) {
      return "status-success";
    }

    if (
      currentStatus === "rejected" ||
      currentStatus === "offer declined"
    ) {
      return "status-rejected";
    }

    return "status-pending";
  };


  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="dashboard-page">

      <div className="page-header">
        <div>
          <h1>Job Applications</h1>

          <p>
            Review and manage candidate applications.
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


      {/* SUMMARY */}

      <div className="stats-grid">

        <div className="stat-card">
          <h3>Total Applications</h3>
          <p>{applications.length}</p>
        </div>

        <div className="stat-card">
          <h3>Applied</h3>
          <p>
            {
              applications.filter(
                (application) =>
                  application.status?.toLowerCase() ===
                  "applied"
              ).length
            }
          </p>
        </div>

        <div className="stat-card">
          <h3>Shortlisted</h3>
          <p>
            {
              applications.filter(
                (application) =>
                  application.status?.toLowerCase() ===
                  "shortlisted"
              ).length
            }
          </p>
        </div>

        <div className="stat-card">
          <h3>Rejected</h3>
          <p>
            {
              applications.filter(
                (application) =>
                  application.status?.toLowerCase() ===
                  "rejected"
              ).length
            }
          </p>
        </div>

      </div>


      {/* APPLICATION TABLE */}

      <h2 className="section-title">
        All Applications
      </h2>

      {loading ? (
        <div className="info-card">
          <p>Loading applications...</p>
        </div>
      ) : applications.length > 0 ? (
        <div className="table-container">

          <table className="data-table">

            <thead>
              <tr>
                <th>Application ID</th>
                <th>Job ID</th>
                <th>Candidate ID</th>
                <th>Status</th>
                <th>Applied At</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {applications.map((application) => (
                <tr key={application.id}>

                  <td>
                    #{application.id}
                  </td>

                  <td>
                    #{application.job_id}
                  </td>

                  <td>
                    #{application.candidate_id}
                  </td>

                  <td>
                    <span
                      className={`status-badge ${getStatusClass(
                        application.status
                      )}`}
                    >
                      {application.status}
                    </span>
                  </td>

                  <td>
                    {application.applied_at
                      ? new Date(
                          application.applied_at
                        ).toLocaleString()
                      : "-"}
                  </td>

                  <td>
                    {application.status?.toLowerCase() ===
                    "applied" ? (
                      <div className="action-buttons">

                        <button
                          className="shortlist-button"
                          onClick={() =>
                            handleApplicationStatus(
                              application.id,
                              "Shortlisted"
                            )
                          }
                        >
                          Shortlist
                        </button>

                        <button
                          className="reject-button"
                          onClick={() =>
                            handleApplicationStatus(
                              application.id,
                              "Rejected"
                            )
                          }
                        >
                          Reject
                        </button>

                      </div>
                    ) : (
                      "-"
                    )}
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      ) : (
        <div className="info-card">
          <p>No job applications found.</p>
        </div>
      )}

    </div>
  );
}

export default Applications;