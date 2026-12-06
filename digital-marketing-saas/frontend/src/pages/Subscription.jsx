import { useEffect, useState } from "react";

import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./Subscription.css";


function Subscription() {

  const [data, setData] = useState(null);
  const [plans, setPlans] = useState({});
  const [loading, setLoading] = useState(true);
  const [buyingPlan, setBuyingPlan] = useState(null);

  // =====================================================
  // Get Role From JWT
  // =====================================================

  const token = localStorage.getItem("token");

  let role = null;

  if (token) {

    try {

      const payload = JSON.parse(
        atob(token.split(".")[1])
      );

      role = payload.role;

    } catch (error) {

      console.error(
        "Invalid token",
        error
      );

    }

  }


  // =====================================================
  // Load Subscription + Plans
  // =====================================================

  useEffect(() => {

    loadSubscription();

  }, []);


  const loadSubscription = async () => {

    try {

      // Get available plans
      const plansResponse = await api.get(
        "/subscriptions/plans"
      );

      setPlans(
        plansResponse.data
      );


      // =================================================
      // SUPER ADMIN
      // =================================================

      if (role === "super_admin") {

        const response = await api.get(
          "/subscriptions/all"
        );

        setData(response.data);

      }

      // =================================================
      // ORGANIZATION USER
      // =================================================

      else {

        const response = await api.get(
          "/dashboard/summary"
        );

        setData(response.data);

      }

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to load subscription"
      );

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // Buy / Upgrade Plan
  // =====================================================

  const buyPlan = async (planName) => {

    if (
      !window.confirm(
        `Do you want to subscribe to the ${planName} plan?`
      )
    ) {

      return;

    }


    try {

      setBuyingPlan(planName);


      const response = await api.post(
        "/subscriptions/checkout",
        {
          plan: planName
        }
      );


      const checkoutUrl =
        response.data.checkout_url;


      if (!checkoutUrl) {

        throw new Error(
          "Stripe checkout URL not received"
        );

      }


      // Redirect to Stripe Checkout

      window.location.href =
        checkoutUrl;

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        error.message ||
        "Failed to create Stripe checkout"
      );

      setBuyingPlan(null);

    }

  };


  // =====================================================
  // Loading
  // =====================================================

  if (loading) {

    return (

      <div>

        <Navbar />

        <div className="layout">

          <Sidebar />

          <main className="content">

            <h2>
              Loading...
            </h2>

          </main>

        </div>

      </div>

    );

  }


  // =====================================================
  // SUPER ADMIN
  // =====================================================

  if (role === "super_admin") {

    const subscriptions =
      data?.subscriptions || [];


    const totalSubscriptions =
      data?.total_subscriptions || 0;


    const activeSubscriptions =
      data?.active_subscriptions || 0;


    const inactiveSubscriptions =
      data?.inactive_subscriptions || 0;


    return (

      <div>

        <Navbar />

        <div className="layout">

          <Sidebar />

          <main className="content">

            <div className="page-header">

              <div>

                <h1>
                  Subscription Monitoring
                </h1>

                <p>
                  Monitor subscriptions across all organizations
                </p>

              </div>

            </div>


            {/* Summary Cards */}

            <div className="cards">

              <div className="card">

                <h3>
                  Total Subscriptions
                </h3>

                <p>
                  {totalSubscriptions}
                </p>

              </div>


              <div className="card">

                <h3>
                  Active Subscriptions
                </h3>

                <p>
                  {activeSubscriptions}
                </p>

              </div>


              <div className="card">

                <h3>
                  Inactive Subscriptions
                </h3>

                <p>
                  {inactiveSubscriptions}
                </p>

              </div>

            </div>


            {/* Subscription Table */}

            <div className="plan-info">

              <h2>
                Organization Subscriptions
              </h2>


              {subscriptions.length === 0 ? (

                <div className="empty-box">

                  <h3>
                    No subscriptions found
                  </h3>

                  <p>
                    There are no subscriptions available.
                  </p>

                </div>

              ) : (

                <div className="subscription-table-container">

                  <table className="subscription-table">

                    <thead>

                      <tr>

                        <th>
                          ID
                        </th>

                        <th>
                          Organization
                        </th>

                        <th>
                          Plan
                        </th>

                        <th>
                          Status
                        </th>

                        <th>
                          Created At
                        </th>

                      </tr>

                    </thead>


                    <tbody>

                      {subscriptions.map(
                        (subscription) => (

                          <tr
                            key={
                              subscription.id
                            }
                          >

                            <td>
                              {subscription.id}
                            </td>

                            <td>

                              <strong>
                                {
                                  subscription.organization_name
                                }
                              </strong>

                            </td>

                            <td>

                              <span className="plan-badge">

                                {
                                  subscription.plan
                                }

                              </span>

                            </td>

                            <td>

                              <span
                                className={
                                  subscription.status ===
                                  "active"
                                    ? "status-active"
                                    : "status-inactive"
                                }
                              >

                                {
                                  subscription.status
                                }

                              </span>

                            </td>

                            <td>

                              {subscription.created_at
                                ? new Date(
                                    subscription.created_at
                                  ).toLocaleDateString()
                                : "-"}

                            </td>

                          </tr>

                        )
                      )}

                    </tbody>

                  </table>

                </div>

              )}

            </div>

          </main>

        </div>

      </div>

    );

  }


  // =====================================================
  // ORGANIZATION ADMIN
  // =====================================================

  if (!data) {

    return (

      <div>

        <Navbar />

        <div className="layout">

          <Sidebar />

          <main className="content">

            <h2>
              Unable to load subscription
            </h2>

          </main>

        </div>

      </div>

    );

  }


  const currentPlan =
    data.subscription?.plan || null;

  const status =
    data.subscription?.status || "Inactive";


  const clientTotal =
    data.clients?.total || 0;

  const clientLimit =
    data.clients?.limit;


  const campaignTotal =
    data.campaigns?.total || 0;

  const campaignLimit =
    data.campaigns?.limit;


  const teamTotal =
    data.team_members?.total || 0;

  const teamLimit =
    data.team_members?.limit;


  // =====================================================
  // Usage Percentage
  // =====================================================

  const getPercentage = (
    total,
    limit
  ) => {

    if (
      limit === null ||
      limit === undefined ||
      limit === 0
    ) {

      return 0;

    }

    return Math.min(
      (total / limit) * 100,
      100
    );

  };


  const clientPercentage =
    getPercentage(
      clientTotal,
      clientLimit
    );


  const campaignPercentage =
    getPercentage(
      campaignTotal,
      campaignLimit
    );


  const teamPercentage =
    getPercentage(
      teamTotal,
      teamLimit
    );


  // =====================================================
  // Plan Card
  // =====================================================

  const renderPlanCard = (
    planName,
    planDetails
  ) => {

    const isCurrentPlan =
      currentPlan === planName;


    return (

      <div
        className={
          isCurrentPlan
            ? "available-plan-card current-plan-card"
            : "available-plan-card"
        }
      >

        <div className="available-plan-header">

          <h3>
            {planName}
          </h3>


          {isCurrentPlan && (

            <span className="current-plan-badge">
              Current Plan
            </span>

          )}

        </div>


        <div className="plan-limit">

          <strong>
            Clients:
          </strong>

          {" "}

          {planDetails.clients === null
            ? "Unlimited"
            : planDetails.clients}

        </div>


        <div className="plan-limit">

          <strong>
            Campaigns:
          </strong>

          {" "}

          {planDetails.campaigns === null
            ? "Unlimited"
            : planDetails.campaigns}

        </div>


        <div className="plan-limit">

          <strong>
            Team Members:
          </strong>

          {" "}

          {planDetails.team_members === null
            ? "Unlimited"
            : planDetails.team_members}

        </div>


        {!isCurrentPlan && (

          <button
            className="buy-plan-btn"
            disabled={
              buyingPlan === planName
            }
            onClick={() =>
              buyPlan(planName)
            }
          >

            {buyingPlan === planName
              ? "Redirecting..."
              : currentPlan
              ? "Upgrade / Change Plan"
              : "Buy Plan"}

          </button>

        )}

      </div>

    );

  };


  return (

    <div>

      <Navbar />

      <div className="layout">

        <Sidebar />

        <main className="content">


          {/* =================================================
              Header
          ================================================= */}

          <div className="page-header">

            <div>

              <h1>
                Subscription
              </h1>

              <p>
                Manage your subscription and usage
              </p>

            </div>

          </div>


          {/* =================================================
              Current Plan
          ================================================= */}

          <div className="subscription-card">

            <div className="subscription-header">

              <div>

                <span className="plan-label">
                  Current Plan
                </span>

                <h2>
                  {currentPlan || "No Plan"}
                </h2>

              </div>


              <span
                className={
                  status === "active"
                    ? "status-active"
                    : "status-inactive"
                }
              >

                {status}

              </span>

            </div>


            <p className="subscription-description">

              {currentPlan
                ? `Your organization is currently using the ${currentPlan} plan.`
                : "Your organization does not have an active subscription."}

            </p>

          </div>


          {/* =================================================
              Available Plans
          ================================================= */}

          <div className="available-plans-section">

            <h2>
              Available Plans
            </h2>

            <p className="section-description">
              Choose a plan that fits your organization.
            </p>


            <div className="available-plans-grid">

              {Object.entries(plans).map(
                ([planName, planDetails]) => (

                  renderPlanCard(
                    planName,
                    planDetails
                  )

                )
              )}

            </div>

          </div>


          {/* =================================================
              Usage
          ================================================= */}

          <div className="usage-section">

            <h2>
              Plan Usage
            </h2>


            <div className="usage-grid">


              {/* Clients */}

              <div className="usage-card">

                <div className="usage-top">

                  <div>

                    <h3>
                      Clients
                    </h3>

                    <p>

                      {clientTotal}
                      {" / "}
                      {clientLimit === null ||
                      clientLimit === undefined
                        ? "Unlimited"
                        : clientLimit}

                    </p>

                  </div>

                </div>


                {clientLimit !== null &&
                  clientLimit !== undefined && (

                    <div className="progress">

                      <div
                        className="progress-bar"
                        style={{
                          width:
                            `${clientPercentage}%`
                        }}
                      />

                    </div>

                  )}


                <span className="usage-text">

                  {clientLimit === null ||
                  clientLimit === undefined
                    ? "Unlimited clients"
                    : `${
                        Math.max(
                          clientLimit -
                          clientTotal,
                          0
                        )
                      } remaining`}

                </span>

              </div>


              {/* Campaigns */}

              <div className="usage-card">

                <div className="usage-top">

                  <div>

                    <h3>
                      Campaigns
                    </h3>

                    <p>

                      {campaignTotal}
                      {" / "}
                      {campaignLimit === null ||
                      campaignLimit === undefined
                        ? "Unlimited"
                        : campaignLimit}

                    </p>

                  </div>

                </div>


                {campaignLimit !== null &&
                  campaignLimit !== undefined && (

                    <div className="progress">

                      <div
                        className="progress-bar"
                        style={{
                          width:
                            `${campaignPercentage}%`
                        }}
                      />

                    </div>

                  )}


                <span className="usage-text">

                  {campaignLimit === null ||
                  campaignLimit === undefined
                    ? "Unlimited campaigns"
                    : `${
                        Math.max(
                          campaignLimit -
                          campaignTotal,
                          0
                        )
                      } remaining`}

                </span>

              </div>


              {/* Team Members */}

              <div className="usage-card">

                <div className="usage-top">

                  <div>

                    <h3>
                      Team Members
                    </h3>

                    <p>

                      {teamTotal}
                      {" / "}
                      {teamLimit === null ||
                      teamLimit === undefined
                        ? "Unlimited"
                        : teamLimit}

                    </p>

                  </div>

                </div>


                {teamLimit !== null &&
                  teamLimit !== undefined && (

                    <div className="progress">

                      <div
                        className="progress-bar"
                        style={{
                          width:
                            `${teamPercentage}%`
                        }}
                      />

                    </div>

                  )}


                <span className="usage-text">

                  {teamLimit === null ||
                  teamLimit === undefined
                    ? "Unlimited team members"
                    : `${
                        Math.max(
                          teamLimit -
                          teamTotal,
                          0
                        )
                      } remaining`}

                </span>

              </div>


            </div>

          </div>


          {/* =================================================
              Plan Information
          ================================================= */}

          <div className="plan-info">

            <h2>
              Plan Information
            </h2>


            <div className="plan-features">

              <div>
                ✓ Clients
              </div>

              <div>
                ✓ Campaign Management
              </div>

              <div>
                ✓ Social Media Management
              </div>

              <div>
                ✓ Instagram Scheduling
              </div>

              <div>
                ✓ Analytics
              </div>

              <div>
                ✓ Team Management
              </div>

            </div>

          </div>

        </main>

      </div>

    </div>

  );

}


export default Subscription;