import { useEffect, useState } from "react";
import api from "../../api/axios";

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // =====================================================
  // LOAD JOBS
  // =====================================================

  useEffect(() => {
    fetchJobs();
  }, []);


  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/jobs/");

      setJobs(response.data);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load jobs."
      );
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // STATUS CLASS
  // =====================================================

  const getStatusClass = (jobStatus) => {
    const currentStatus =
      jobStatus?.toLowerCase();

    if (currentStatus === "open") {
      return "status-success";
    }

    if (
      currentStatus === "closed" ||
      currentStatus === "inactive"
    ) {
      return "status-rejected";
    }

    return "status-pending";
  };


  // =====================================================
  // CALCULATE COUNTS
  // =====================================================

  const openJobs = jobs.filter(
    (job) =>
      job.status?.toLowerCase() === "open"
  ).length;

  const closedJobs = jobs.filter(
    (job) =>
      job.status?.toLowerCase() === "closed"
  ).length;


  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="dashboard-page">

      {/* PAGE HEADER */}

      <div className="page-header">
        <div>
          <h1>Jobs</h1>

          <p>
            View all job openings in your organization.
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
          <h3>Total Jobs</h3>
          <p>{jobs.length}</p>
        </div>

        <div className="stat-card">
          <h3>Open Jobs</h3>
          <p>{openJobs}</p>
        </div>

        <div className="stat-card">
          <h3>Closed Jobs</h3>
          <p>{closedJobs}</p>
        </div>

      </div>


      {/* JOBS TABLE */}

      <h2 className="section-title">
        All Jobs
      </h2>

      {loading ? (
        <div className="info-card">
          <p>Loading jobs...</p>
        </div>
      ) : jobs.length > 0 ? (
        <div className="table-container">

          <table className="data-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Job Title</th>
                <th>Location</th>
                <th>Salary</th>
                <th>Employment Type</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {jobs.map((job) => (
                <tr key={job.id}>

                  <td>
                    #{job.id}
                  </td>

                  <td>
                    {job.title}
                  </td>

                  <td>
                    {job.location}
                  </td>

                  <td>
                    {job.salary_range || "-"}
                  </td>

                  <td>
                    {job.employment_type || "-"}
                  </td>

                  <td>
                    <span
                      className={`status-badge ${getStatusClass(
                        job.status
                      )}`}
                    >
                      {job.status}
                    </span>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      ) : (
        <div className="info-card">
          <p>No jobs found.</p>
        </div>
      )}

    </div>
  );
}

export default Jobs;