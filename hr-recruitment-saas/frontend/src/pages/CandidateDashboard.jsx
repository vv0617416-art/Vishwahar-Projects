import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function CandidateDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [offers, setOffers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // =====================================================
  // LOAD DASHBOARD DATA
  // =====================================================

  useEffect(() => {
    fetchDashboardData();
  }, []);


  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        jobsResponse,
        applicationsResponse,
        offersResponse,
      ] = await Promise.all([
        api.get("/jobs/"),
        api.get("/job-applications/my-applications"),
        api.get("/offer-letters/my-offers"),
      ]);

      setJobs(jobsResponse.data);
      setApplications(applicationsResponse.data);
      setOffers(offersResponse.data);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load candidate dashboard."
      );
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // CALCULATE COUNTS
  // =====================================================

  const openJobs = jobs.filter(
    (job) =>
      job.status?.toLowerCase() === "open"
  ).length;


  const appliedApplications = applications.filter(
    (application) =>
      application.status?.toLowerCase() === "applied"
  ).length;


  const shortlistedApplications = applications.filter(
    (application) =>
      application.status?.toLowerCase() === "shortlisted"
  ).length;


  const pendingOffers = offers.filter(
    (offer) =>
      offer.status?.toLowerCase() === "offer sent"
  ).length;


  const acceptedOffers = offers.filter(
    (offer) =>
      offer.status?.toLowerCase() === "offer accepted"
  ).length;


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="dashboard-page">

        <div className="info-card">
          <p>Loading candidate dashboard...</p>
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
          <h1>Candidate Dashboard</h1>

          <p>
            Welcome, {user.name || "Candidate"}
          </p>
        </div>

      </div>


      {/* ERROR */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}


      {/* JOB SEARCH OVERVIEW */}

      <h2 className="section-title">
        Job Search Overview
      </h2>


      <div className="stats-grid">

        <div className="stat-card">
          <h3>Available Jobs</h3>
          <p>{openJobs}</p>
        </div>


        <div className="stat-card">
          <h3>Total Applications</h3>
          <p>{applications.length}</p>
        </div>


        <div className="stat-card">
          <h3>Applied</h3>
          <p>{appliedApplications}</p>
        </div>


        <div className="stat-card">
          <h3>Shortlisted</h3>
          <p>{shortlistedApplications}</p>
        </div>


        <div className="stat-card">
          <h3>Total Offers</h3>
          <p>{offers.length}</p>
        </div>


        <div className="stat-card">
          <h3>Pending Offers</h3>
          <p>{pendingOffers}</p>
        </div>


        <div className="stat-card">
          <h3>Accepted Offers</h3>
          <p>{acceptedOffers}</p>
        </div>

      </div>


      {/* QUICK ACTIONS */}

      <h2 className="section-title">
        Quick Actions
      </h2>


      <div className="quick-actions-grid">

        <button
          className="quick-action-card"
          onClick={() =>
            navigate("/candidate/jobs")
          }
        >
          <h3>Browse Available Jobs</h3>

          <p>
            Explore open job positions and submit applications.
          </p>
        </button>


        <button
          className="quick-action-card"
          onClick={() =>
            navigate("/candidate/applications")
          }
        >
          <h3>Track My Applications</h3>

          <p>
            Check the current status of your job applications.
          </p>
        </button>


        <button
          className="quick-action-card"
          onClick={() =>
            navigate("/candidate/offers")
          }
        >
          <h3>View My Offers</h3>

          <p>
            Download, accept or decline your job offers.
          </p>
        </button>

      </div>

    </div>
  );
}

export default CandidateDashboard;