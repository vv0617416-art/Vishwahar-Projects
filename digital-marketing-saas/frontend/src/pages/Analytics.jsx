import { useEffect, useState } from "react";
import api from "../services/api";
import "./Analytics.css";

function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/analytics/");

      setData(response.data);
    } catch (err) {
      console.error("Analytics error:", err);

      if (err.response?.status === 403) {
        setError(
          "Only Super Admin can access platform analytics."
        );
      } else {
        setError("Failed to load analytics.");
      }
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="analytics-page">
        <h1>Super Admin Dashboard</h1>
        <p className="loading">
          Loading platform data...
        </p>
      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error) {
    return (
      <div className="analytics-page">

        <div className="analytics-header">

          <div>
            <h1>
              Super Admin Dashboard
            </h1>

            <p>
              Platform-wide overview
            </p>
          </div>

          <button
            className="refresh-btn"
            onClick={fetchAnalytics}
          >
            Refresh
          </button>

        </div>

        <div className="error-box">
          {error}
        </div>

      </div>
    );
  }

  if (!data) {
    return null;
  }

  // =====================================================
  // DATA
  // =====================================================

  const organizations = [
    ...(data.organizations || [])
  ].sort(
    (a, b) =>
      Number(a.organization_id) -
      Number(b.organization_id)
  );

  const campaigns = [
    ...(data.campaigns || [])
  ].sort(
    (a, b) =>
      Number(a.campaign_id) -
      Number(b.campaign_id)
  );

  const scheduledPosts = [
    ...(data.scheduled_posts || [])
  ].sort(
    (a, b) =>
      Number(a.post_id) -
      Number(b.post_id)
  );

  // =====================================================
  // DASHBOARD COUNTS
  // =====================================================

  const totalOrganizations =
    data.total_organizations ??
    organizations.length;

  const totalUsers =
    data.total_users ?? 0;

  const totalClients =
    data.total_clients ?? 0;

  const totalCampaigns =
    data.total_campaigns ??
    campaigns.length;

  const socialAccounts =
    data.social_accounts ??
    data.total_social_accounts ??
    0;

  const socialPosts =
    data.social_posts ??
    data.total_social_posts ??
    0;

  const activeCampaigns =
    data.active_campaigns ?? 0;

  const pendingApprovals =
    data.pending_approvals ?? 0;

  const activeSubscriptions =
    data.active_subscriptions ?? 0;

  const totalSubscriptions =
    data.total_subscriptions ?? 0;

  const scheduledPostCount =
    data.scheduled_posts_count ??
    scheduledPosts.length;

  const publishedPosts =
    data.published_posts ?? 0;

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="analytics-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="analytics-header">

        <div>

          <h1>
            Super Admin Dashboard
          </h1>

          <p>
            Platform-wide overview
          </p>

        </div>

        <button
          className="refresh-btn"
          onClick={fetchAnalytics}
        >
          Refresh
        </button>

      </div>


      {/* =================================================
          SUMMARY CARDS
      ================================================= */}

      <div className="analytics-cards">

        {/* Organizations */}

        <div className="analytics-card">

          <h3>
            Organizations
          </h3>

          <strong>
            {totalOrganizations}
          </strong>

        </div>


        {/* Total Users */}

        <div className="analytics-card">

          <h3>
            Total Users
          </h3>

          <strong>
            {totalUsers}
          </strong>

        </div>


        {/* Total Clients */}

        <div className="analytics-card">

          <h3>
            Total Clients
          </h3>

          <strong>
            {totalClients}
          </strong>

        </div>


        {/* Total Campaigns */}

        <div className="analytics-card">

          <h3>
            Total Campaigns
          </h3>

          <strong>
            {totalCampaigns}
          </strong>

        </div>


        {/* Social Accounts */}

        <div className="analytics-card">

          <h3>
            Social Accounts
          </h3>

          <strong>
            {socialAccounts}
          </strong>

        </div>


        {/* Social Posts */}

        <div className="analytics-card">

          <h3>
            Social Posts
          </h3>

          <strong>
            {socialPosts}
          </strong>

        </div>


        {/* Active Campaigns */}

        <div className="analytics-card">

          <h3>
            Active Campaigns
          </h3>

          <strong>
            {activeCampaigns}
          </strong>

        </div>


        {/* Pending Approvals */}

        <div className="analytics-card">

          <h3>
            Pending Approvals
          </h3>

          <strong>
            {pendingApprovals}
          </strong>

        </div>


        {/* Active Subscriptions */}

        <div className="analytics-card">

          <h3>
            Active Subscriptions
          </h3>

          <strong>
            {activeSubscriptions}
          </strong>

        </div>


        {/* Total Subscriptions */}

        <div className="analytics-card">

          <h3>
            Total Subscriptions
          </h3>

          <strong>
            {totalSubscriptions}
          </strong>

        </div>


        {/* Scheduled Posts */}

        <div className="analytics-card">

          <h3>
            Scheduled Posts
          </h3>

          <strong>
            {scheduledPostCount}
          </strong>

        </div>


        {/* Published Posts */}

        <div className="analytics-card">

          <h3>
            Published Posts
          </h3>

          <strong>
            {publishedPosts}
          </strong>

        </div>

      </div>


      {/* =================================================
          ORGANIZATION LIST
      ================================================= */}

      <div className="analytics-section">

        <div className="section-header">

          <h2>
            Organizations
          </h2>

          <p>
            All organizations registered on the platform
          </p>

        </div>


        <div className="table-container">

          <table>

            <thead>

              <tr>

                <th>
                  ID
                </th>

                <th>
                  Organization Name
                </th>

              </tr>

            </thead>


            <tbody>

              {organizations.length > 0 ? (

                organizations.map(
                  (organization) => (

                    <tr
                      key={
                        organization.organization_id
                      }
                    >

                      <td>
                        {
                          organization.organization_id
                        }
                      </td>

                      <td>
                        <strong>
                          {
                            organization.organization_name
                          }
                        </strong>
                      </td>

                    </tr>

                  )
                )

              ) : (

                <tr>

                  <td
                    colSpan="2"
                    className="empty-row"
                  >
                    No organizations available
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* =================================================
          CAMPAIGN LIST
      ================================================= */}

      <div className="analytics-section">

        <div className="section-header">

          <h2>
            Campaigns
          </h2>

          <p>
            All campaigns across the platform
          </p>

        </div>


        <div className="table-container">

          <table>

            <thead>

              <tr>

                <th>
                  ID
                </th>

                <th>
                  Campaign
                </th>

                <th>
                  Organization
                </th>

              </tr>

            </thead>


            <tbody>

              {campaigns.length > 0 ? (

                campaigns.map(
                  (campaign) => (

                    <tr
                      key={
                        campaign.campaign_id
                      }
                    >

                      <td>
                        {
                          campaign.campaign_id
                        }
                      </td>

                      <td>
                        <strong>
                          {
                            campaign.campaign_name
                          }
                        </strong>
                      </td>

                      <td>
                        {
                          campaign.organization_name
                        }
                      </td>

                    </tr>

                  )
                )

              ) : (

                <tr>

                  <td
                    colSpan="3"
                    className="empty-row"
                  >
                    No campaigns available
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* =================================================
          SCHEDULED POSTS
      ================================================= */}

      <div className="analytics-section">

        <div className="section-header">

          <h2>
            Scheduled Posts
          </h2>

          <p>
            Posts scheduled across all organizations
          </p>

        </div>


        <div className="table-container">

          <table>

            <thead>

              <tr>

                <th>
                  ID
                </th>

                <th>
                  Campaign
                </th>

                <th>
                  Account
                </th>

                <th>
                  Platform
                </th>

                <th>
                  Content
                </th>

                <th>
                  Scheduled At
                </th>

                <th>
                  Status
                </th>

              </tr>

            </thead>


            <tbody>

              {scheduledPosts.length > 0 ? (

                scheduledPosts.map(
                  (post) => (

                    <tr
                      key={post.post_id}
                    >

                      <td>
                        {post.post_id}
                      </td>

                      <td>
                        <strong>
                          {post.campaign_name || "-"}
                        </strong>
                      </td>

                      <td>
                        {post.account_name || "-"}
                      </td>

                      <td>
                        {post.platform || "-"}
                      </td>

                      <td>
                        {post.content || "-"}
                      </td>

                      <td>
                        {post.scheduled_at
                          ? new Date(
                              post.scheduled_at
                            ).toLocaleString()
                          : "-"}
                      </td>

                      <td>
                        {post.status || "-"}
                      </td>

                    </tr>

                  )
                )

              ) : (

                <tr>

                  <td
                    colSpan="7"
                    className="empty-row"
                  >
                    No scheduled posts available
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default Analytics;