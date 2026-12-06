import { useEffect, useState } from "react";
import api from "../../api/axios";

function AvailableJobs() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [applyingJobId, setApplyingJobId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");


  // =====================================================
  // LOAD JOBS AND MY APPLICATIONS
  // =====================================================

  useEffect(() => {
    fetchData();
  }, []);


  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        jobsResponse,
        applicationsResponse,
      ] = await Promise.all([
        api.get("/jobs/"),
        api.get("/job-applications/my-applications"),
      ]);

      setJobs(jobsResponse.data);
      setApplications(applicationsResponse.data);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load available jobs."
      );
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // APPLY FOR JOB
  // =====================================================

  const handleApply = async (jobId) => {
    try {
      setApplyingJobId(jobId);
      setError("");
      setSuccess("");

      await api.post("/job-applications/", {
        job_id: jobId,
      });

      setSuccess(
        "Job application submitted successfully."
      );

      await fetchData();

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to apply for this job."
      );
    } finally {
      setApplyingJobId(null);
    }
  };


  // =====================================================
  // CHECK ALREADY APPLIED
  // =====================================================

  const hasAlreadyApplied = (jobId) => {
    return applications.some(
      (application) =>
        Number(application.job_id) === Number(jobId)
    );
  };


  // =====================================================
  // FILTER OPEN JOBS
  // =====================================================

  const openJobs = jobs.filter(
    (job) =>
      job.status?.toLowerCase() === "open"
  );


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="info-card">
          <p>Loading available jobs...</p>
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
          <h1>Available Jobs</h1>

          <p>
            Explore open positions and apply for jobs.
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
          <h3>Available Jobs</h3>
          <p>{openJobs.length}</p>
        </div>

        <div className="stat-card">
          <h3>My Applications</h3>
          <p>{applications.length}</p>
        </div>

      </div>


      {/* JOB CARDS */}

      <h2 className="section-title">
        Open Positions
      </h2>

      {openJobs.length > 0 ? (
        <div className="candidate-jobs-grid">

          {openJobs.map((job) => {
            const alreadyApplied =
              hasAlreadyApplied(job.id);

            return (
              <div
                className="candidate-job-card"
                key={job.id}
              >

                <div className="candidate-job-header">

                  <div>
                    <h3>{job.title}</h3>
                    <p>{job.location}</p>
                  </div>

                  <span className="status-badge status-success">
                    {job.status}
                  </span>

                </div>


                <p className="candidate-job-description">
                  {job.description ||
                    "No description available."}
                </p>


                <div className="candidate-job-details">

                  <div>
                    <strong>Salary</strong>
                    <span>
                      {job.salary_range || "-"}
                    </span>
                  </div>

                  <div>
                    <strong>Employment Type</strong>
                    <span>
                      {job.employment_type || "-"}
                    </span>
                  </div>

                </div>


                <div className="candidate-job-actions">

                  {alreadyApplied ? (
                    <button
                      className="already-applied-button"
                      disabled
                    >
                      Already Applied
                    </button>
                  ) : (
                    <button
                      className="primary-button"
                      onClick={() =>
                        handleApply(job.id)
                      }
                      disabled={
                        applyingJobId === job.id
                      }
                    >
                      {applyingJobId === job.id
                        ? "Applying..."
                        : "Apply Now"}
                    </button>
                  )}

                </div>

              </div>
            );
          })}

        </div>
      ) : (
        <div className="info-card">
          <p>
            No open jobs are currently available.
          </p>
        </div>
      )}

    </div>
  );
}

export default AvailableJobs;