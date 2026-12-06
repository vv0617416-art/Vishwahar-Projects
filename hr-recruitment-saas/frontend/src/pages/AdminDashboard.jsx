import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function AdminDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [analytics, setAnalytics] = useState({
    total_jobs: 0,
    open_jobs: 0,
    total_applications: 0,
    shortlisted_candidates: 0,
    interviews_scheduled: 0,
    selected_candidates: 0,
    total_recruiters: 0,
  });

  const [organization, setOrganization] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [payments, setPayments] = useState([]);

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
        analyticsResponse,
        organizationResponse,
        subscriptionResponse,
        paymentsResponse,
      ] = await Promise.all([
        api.get("/analytics/dashboard"),
        api.get("/organizations/my-organization"),
        api.get("/subscriptions/my-subscription"),
        api.get("/payments/history"),
      ]);

      setAnalytics(analyticsResponse.data);
      setOrganization(organizationResponse.data);
      setSubscription(subscriptionResponse.data);
      setPayments(paymentsResponse.data);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load company admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  };


  // =====================================================
  // CALCULATE PAYMENT DATA
  // =====================================================

  const successfulPayments = payments.filter(
    (payment) =>
      payment.status?.toLowerCase() === "succeeded"
  );

  const totalSuccessfulAmount =
    successfulPayments.reduce(
      (total, payment) =>
        total + Number(payment.amount || 0),
      0
    );


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="dashboard-page">

        <div className="info-card">
          <p>
            Loading company admin dashboard...
          </p>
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
          <h1>Company Admin Dashboard</h1>

          <p>
            Welcome, {user.name || "Company Admin"}
          </p>
        </div>

      </div>


      {/* ERROR */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}


      {/* RECRUITMENT ANALYTICS */}

      <h2 className="section-title">
        Recruitment Analytics
      </h2>

      <div className="stats-grid">

        <div className="stat-card">
          <h3>Total Jobs</h3>
          <p>{analytics.total_jobs}</p>
        </div>

        <div className="stat-card">
          <h3>Open Jobs</h3>
          <p>{analytics.open_jobs}</p>
        </div>

        <div className="stat-card">
          <h3>Total Applications</h3>
          <p>{analytics.total_applications}</p>
        </div>

        <div className="stat-card">
          <h3>Shortlisted</h3>
          <p>{analytics.shortlisted_candidates}</p>
        </div>

        <div className="stat-card">
          <h3>Interviews Scheduled</h3>
          <p>{analytics.interviews_scheduled}</p>
        </div>

        <div className="stat-card">
          <h3>Selected Candidates</h3>
          <p>{analytics.selected_candidates}</p>
        </div>

        <div className="stat-card">
          <h3>Total Recruiters</h3>
          <p>{analytics.total_recruiters}</p>
        </div>

      </div>


      {/* COMPANY OVERVIEW */}

      <h2 className="section-title">
        Company Overview
      </h2>

      <div className="stats-grid">

        <div className="stat-card">
          <h3>Company Name</h3>

          <p>
            {organization?.company_name || "-"}
          </p>
        </div>


        <div className="stat-card">
          <h3>Subscription Plan</h3>

          <p>
            {subscription?.plan ||
              organization?.subscription_plan ||
              "-"}
          </p>
        </div>


        <div className="stat-card">
          <h3>Subscription Status</h3>

          <p>
            {subscription?.status || "-"}
          </p>
        </div>


        <div className="stat-card">
          <h3>Successful Payments</h3>

          <p>
            {successfulPayments.length}
          </p>
        </div>


        <div className="stat-card">
          <h3>Total Paid Amount</h3>

          <p>
            ₹
            {totalSuccessfulAmount.toLocaleString(
              "en-IN",
              {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }
            )}
          </p>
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
            navigate("/admin/organization")
          }
        >
          <h3>Organization</h3>

          <p>
            View your company and organization details.
          </p>
        </button>


        <button
          className="quick-action-card"
          onClick={() =>
            navigate("/admin/subscription")
          }
        >
          <h3>Subscription</h3>

          <p>
            View the current subscription plan and status.
          </p>
        </button>


        <button
          className="quick-action-card"
          onClick={() =>
            navigate("/admin/payments")
          }
        >
          <h3>Payment History</h3>

          <p>
            View all subscription payment transactions.
          </p>
        </button>

      </div>

    </div>
  );
}

export default AdminDashboard;