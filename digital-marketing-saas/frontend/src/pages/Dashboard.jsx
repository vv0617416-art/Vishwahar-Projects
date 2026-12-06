import { useEffect, useState } from "react";

import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./Dashboard.css";


function Dashboard() {

  const [data, setData] = useState(null);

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
  // Load Dashboard
  // =====================================================

  useEffect(() => {

    loadDashboard();

  }, []);


  const loadDashboard = async () => {

    try {

      const response = await api.get(
        "/dashboard/summary"
      );

      setData(response.data);

    } catch (error) {

      console.error(error);

    }

  };


  // =====================================================
  // Loading
  // =====================================================

  if (!data) {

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
  // SUPER ADMIN DASHBOARD
  // =====================================================

  if (role === "super_admin") {

    return (

      <div>

        <Navbar />

        <div className="layout">

          <Sidebar />

          <main className="content">

            <h1>
              Super Admin Dashboard
            </h1>

            <p className="dashboard-subtitle">
              Platform-wide overview
            </p>


            {/* =================================================
                Platform Statistics
            ================================================= */}

            <div className="cards">


              {/* Organizations */}

              <div className="card">

                <h3>
                  Organizations
                </h3>

                <p>
                  {data.platform?.organizations || 0}
                </p>

              </div>


              {/* Users */}

              <div className="card">

                <h3>
                  Total Users
                </h3>

                <p>
                  {data.platform?.users || 0}
                </p>

              </div>


              {/* Clients */}

              <div className="card">

                <h3>
                  Total Clients
                </h3>

                <p>
                  {data.platform?.clients || 0}
                </p>

              </div>


              {/* Campaigns */}

              <div className="card">

                <h3>
                  Total Campaigns
                </h3>

                <p>
                  {data.platform?.campaigns || 0}
                </p>

              </div>


              {/* Social Accounts */}

              <div className="card">

                <h3>
                  Social Accounts
                </h3>

                <p>
                  {data.platform?.social_accounts || 0}
                </p>

              </div>


              {/* Social Posts */}

              <div className="card">

                <h3>
                  Social Posts
                </h3>

                <p>
                  {data.platform?.social_posts || 0}
                </p>

              </div>


              {/* Active Campaigns */}

              <div className="card">

                <h3>
                  Active Campaigns
                </h3>

                <p>
                  {data.campaigns?.active || 0}
                </p>

              </div>


              {/* Pending Approval */}

              <div className="card">

                <h3>
                  Pending Approvals
                </h3>

                <p>
                  {data.campaigns?.pending_approval || 0}
                </p>

              </div>


              {/* Active Subscriptions */}

              <div className="card">

                <h3>
                  Active Subscriptions
                </h3>

                <p>
                  {data.subscriptions?.active || 0}
                </p>

              </div>


              {/* Total Subscriptions */}

              <div className="card">

                <h3>
                  Total Subscriptions
                </h3>

                <p>
                  {data.subscriptions?.total || 0}
                </p>

              </div>


              {/* Scheduled Posts */}

              <div className="card">

                <h3>
                  Scheduled Posts
                </h3>

                <p>
                  {data.social_media?.scheduled_posts || 0}
                </p>

              </div>


              {/* Published Posts */}

              <div className="card">

                <h3>
                  Published Posts
                </h3>

                <p>
                  {data.social_media?.published_posts || 0}
                </p>

              </div>


            </div>

          </main>

        </div>

      </div>

    );

  }


  // =====================================================
  // NORMAL ORGANIZATION DASHBOARD
  // =====================================================

  return (

    <div>

      <Navbar />

      <div className="layout">

        <Sidebar />

        <main className="content">

          <h1>
            Dashboard
          </h1>


          <div className="cards">


            {/* Clients */}

            <div className="card">

              <h3>
                Clients
              </h3>

              <p>
                {data.clients?.total || 0}
              </p>

            </div>


            {/* Campaigns */}

            <div className="card">

              <h3>
                Campaigns
              </h3>

              <p>
                {data.campaigns?.total || 0}
              </p>

            </div>


            {/* Active Campaigns */}

            <div className="card">

              <h3>
                Active Campaigns
              </h3>

              <p>
                {data.campaigns?.active || 0}
              </p>

            </div>


            {/* Social Accounts */}

            <div className="card">

              <h3>
                Social Accounts
              </h3>

              <p>
                {data.social_media?.total_accounts || 0}
              </p>

            </div>


            {/* Total Posts */}

            <div className="card">

              <h3>
                Total Posts
              </h3>

              <p>
                {data.social_media?.total_posts || 0}
              </p>

            </div>


            {/* Scheduled Posts */}

            <div className="card">

              <h3>
                Scheduled Posts
              </h3>

              <p>
                {data.social_media?.scheduled_posts || 0}
              </p>

            </div>


            {/* Published Posts */}

            <div className="card">

              <h3>
                Published Posts
              </h3>

              <p>
                {data.social_media?.published_posts || 0}
              </p>

            </div>


            {/* Failed Posts */}

            <div className="card">

              <h3>
                Failed Posts
              </h3>

              <p>
                {data.social_media?.failed_posts || 0}
              </p>

            </div>


            {/* Subscription */}

            <div className="card">

              <h3>
                Subscription
              </h3>

              <p>
                {data.subscription?.plan || "-"}
              </p>

              <small>
                {data.subscription?.status || "-"}
              </small>

            </div>


          </div>

        </main>

      </div>

    </div>

  );

}


export default Dashboard;