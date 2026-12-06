import { useEffect, useState } from "react";
import api from "../../api/axios";

function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // =====================================================
  // LOAD MY APPLICATIONS AND JOBS
  // =====================================================

  useEffect(() => {
    fetchApplicationData();
  }, []);


  const fetchApplicationData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        applicationsResponse,
        jobsResponse,
      ] = await Promise.all([
        api.get("/job-applications/my-applications"),
        api.get("/jobs/"),
      ]);

      setApplications(applicationsResponse.data);
      setJobs(jobsResponse.data);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load your applications."
      );
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // GET JOB TITLE
  // =====================================================

  const getJobTitle = (jobId) => {
    const job = jobs.find(
      (item) =>
        Number(item.id) === Number(jobId)
    );

    return job
      ? job.title
      : `Job #${jobId}`;
  };


  // =====================================================
  // STATUS CLASS
  // =====================================================

  const getStatusClass = (applicationStatus) => {
    const currentStatus =
      applicationStatus?.toLowerCase();

    if (
      currentStatus === "shortlisted" ||
      currentStatus === "interview scheduled" ||
      currentStatus === "interview completed" ||
      currentStatus === "offer sent" ||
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
  // COUNTS
  // =====================================================

  const appliedCount = applications.filter(
    (application) =>
      application.status?.toLowerCase() ===
      "applied"
  ).length;

  const shortlistedCount = applications.filter(
    (application) =>
      application.status?.toLowerCase() ===
      "shortlisted"
  ).length;

  const acceptedCount = applications.filter(
    (application) =>
      application.status?.toLowerCase() ===
      "offer accepted"
  ).length;


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="info-card">
          <p>Loading your applications...</p>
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
          <h1>My Applications</h1>

          <p>
            Track the status of your job applications.
          </p>
        </div>
      </div>


      {/* ERROR */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}


      {/* SUMMARY CARDS */}

      <div className="stats-grid">

        <div className="stat-card">
          <h3>Total Applications</h3>
          <p>{applications.length}</p>
        </div>

        <div className="stat-card">
          <h3>Applied</h3>
          <p>{appliedCount}</p>
        </div>

        <div className="stat-card">
          <h3>Shortlisted</h3>
          <p>{shortlistedCount}</p>
        </div>

        <div className="stat-card">
          <h3>Offers Accepted</h3>
          <p>{acceptedCount}</p>
        </div>

      </div>


      {/* APPLICATIONS TABLE */}

      <h2 className="section-title">
        Application History
      </h2>

      {applications.length > 0 ? (
        <div className="table-container">

          <table className="data-table">

            <thead>
              <tr>
                <th>Application ID</th>
                <th>Job</th>
                <th>Status</th>
                <th>Applied At</th>
              </tr>
            </thead>

            <tbody>

              {applications.map((application) => (
                <tr key={application.id}>

                  <td>
                    #{application.id}
                  </td>

                  <td>
                    {getJobTitle(
                      application.job_id
                    )}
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

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      ) : (
        <div className="info-card">
          <p>
            You have not applied for any jobs yet.
          </p>
        </div>
      )}

    </div>
  );
}

export default MyApplications;