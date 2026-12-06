import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function RecruiterDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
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
        interviewsResponse,
        offersResponse,
      ] = await Promise.all([
        api.get("/jobs/"),
        api.get("/job-applications/"),
        api.get("/interviews/"),
        api.get("/offer-letters/"),
      ]);

      setJobs(jobsResponse.data);
      setApplications(applicationsResponse.data);
      setInterviews(interviewsResponse.data);
      setOffers(offersResponse.data);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load recruiter dashboard."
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

  const scheduledInterviews = interviews.filter(
    (interview) =>
      interview.status?.toLowerCase() === "scheduled"
  ).length;

  const completedInterviews = interviews.filter(
    (interview) =>
      interview.status?.toLowerCase() === "completed"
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
          <p>Loading recruiter dashboard...</p>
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
          <h1>Recruiter Dashboard</h1>

          <p>
            Welcome, {user.name || "Recruiter"}
          </p>
        </div>
      </div>


      {/* ERROR */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}


      {/* RECRUITMENT OVERVIEW */}

      <h2 className="section-title">
        Recruitment Overview
      </h2>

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
          <h3>Total Applications</h3>
          <p>{applications.length}</p>
        </div>

        <div className="stat-card">
          <h3>New Applications</h3>
          <p>{appliedApplications}</p>
        </div>

        <div className="stat-card">
          <h3>Shortlisted</h3>
          <p>{shortlistedApplications}</p>
        </div>

        <div className="stat-card">
          <h3>Scheduled Interviews</h3>
          <p>{scheduledInterviews}</p>
        </div>

        <div className="stat-card">
          <h3>Completed Interviews</h3>
          <p>{completedInterviews}</p>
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
            navigate("/recruiter/jobs")
          }
        >
          <h3>Manage Jobs</h3>

          <p>
            Create, update and manage job openings.
          </p>
        </button>


        <button
          className="quick-action-card"
          onClick={() =>
            navigate("/recruiter/applications")
          }
        >
          <h3>Review Applications</h3>

          <p>
            Shortlist or reject candidate applications.
          </p>
        </button>


        <button
          className="quick-action-card"
          onClick={() =>
            navigate("/recruiter/interviews")
          }
        >
          <h3>Manage Interviews</h3>

          <p>
            Schedule and complete candidate interviews.
          </p>
        </button>


        <button
          className="quick-action-card"
          onClick={() =>
            navigate("/recruiter/offers")
          }
        >
          <h3>Offer Letters</h3>

          <p>
            Create and download candidate offer letters.
          </p>
        </button>

      </div>

    </div>
  );
}

export default RecruiterDashboard;