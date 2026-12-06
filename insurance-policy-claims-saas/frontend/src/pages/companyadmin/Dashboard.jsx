import { useEffect, useState } from "react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";

import {
  Users,
  ShieldCheck,
  FileText,
  ClipboardCheck,
  Wallet,
  UserCog
} from "lucide-react";


function Dashboard() {

  const [counts, setCounts] = useState({
    customers: 0,
    agents: 0,
    policies: 0,
    claims: 0,
    surveys: 0,
    settlements: 0
  });

  const [loading, setLoading] = useState(true);


  // =====================================================
  // LOAD DASHBOARD DATA
  // =====================================================

  const loadDashboard = async () => {

    try {

      setLoading(true);

      const token = localStorage.getItem("token");

      const headers = {
        Accept: "application/json",
        Authorization: `Bearer ${token}`
      };


      // -------------------------------------------------
      // COMPANY USERS
      // -------------------------------------------------

      const usersResponse = await fetch(
        "http://127.0.0.1:8000/users/company-users",
        {
          headers
        }
      );

      const usersData = usersResponse.ok
        ? await usersResponse.json()
        : [];


      // -------------------------------------------------
      // POLICY PLANS
      // -------------------------------------------------

      const policiesResponse = await fetch(
        "http://127.0.0.1:8000/policies/",
        {
          headers
        }
      );

      const policiesData = policiesResponse.ok
        ? await policiesResponse.json()
        : [];


      // -------------------------------------------------
      // COMPANY CLAIMS
      // -------------------------------------------------

      const claimsResponse = await fetch(
        "http://127.0.0.1:8000/claims/company-claims",
        {
          headers
        }
      );

      const claimsData = claimsResponse.ok
        ? await claimsResponse.json()
        : [];


      // -------------------------------------------------
      // CUSTOMER COUNT
      // -------------------------------------------------

      const customers = usersData.filter(
        (user) => user.role === "customer"
      );


      // -------------------------------------------------
      // AGENT COUNT
      // -------------------------------------------------

      const agents = usersData.filter(
        (user) => user.role === "agent"
      );


      // -------------------------------------------------
      // SURVEY COUNT
      // -------------------------------------------------

      let surveyCount = 0;


      if (claimsData.length > 0) {

        const surveyResults = await Promise.all(

          claimsData.map(async (claim) => {

            try {

              const response = await fetch(
                `http://127.0.0.1:8000/surveys/report/${claim.id}`,
                {
                  headers
                }
              );

              return response.ok;

            } catch {

              return false;

            }

          })

        );

        surveyCount = surveyResults.filter(
          (result) => result === true
        ).length;

      }


      // -------------------------------------------------
      // SETTLEMENT COUNT
      // -------------------------------------------------

      let settlementCount = 0;


      if (claimsData.length > 0) {

        const settlementResults = await Promise.all(

          claimsData.map(async (claim) => {

            try {

              const response = await fetch(
                `http://127.0.0.1:8000/settlements/claim/${claim.id}`,
                {
                  headers
                }
              );

              return response.ok;

            } catch {

              return false;

            }

          })

        );

        settlementCount = settlementResults.filter(
          (result) => result === true
        ).length;

      }


      // -------------------------------------------------
      // SET COUNTS
      // -------------------------------------------------

      setCounts({

        customers: customers.length,

        agents: agents.length,

        policies: policiesData.length,

        claims: claimsData.length,

        surveys: surveyCount,

        settlements: settlementCount

      });


    } catch (error) {

      console.log(
        "Dashboard error:",
        error
      );

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // LOAD
  // =====================================================

  useEffect(() => {

    loadDashboard();

  }, []);


  // =====================================================
  // CARDS
  // =====================================================

  const cards = [

    {
      title: "Total Customers",
      value: counts.customers,
      icon: Users
    },

    {
      title: "Total Agents",
      value: counts.agents,
      icon: UserCog
    },

    {
      title: "Policy Plans",
      value: counts.policies,
      icon: ShieldCheck
    },

    {
      title: "Total Claims",
      value: counts.claims,
      icon: FileText
    },

    {
      title: "Surveys",
      value: counts.surveys,
      icon: ClipboardCheck
    },

    {
      title: "Settlements",
      value: counts.settlements,
      icon: Wallet
    }

  ];


  // =====================================================
  // PAGE
  // =====================================================

  return (

    <div className="app-layout">


      {/* SIDEBAR */}

      <Sidebar />


      {/* MAIN AREA */}

      <div className="main-area">


        {/* NAVBAR */}

        <Navbar />


        {/* CONTENT */}

        <main className="dashboard">


          {/* HEADING */}

          <div className="page-heading">

            <div>

              <h1>
                Dashboard
              </h1>

              <p>
                Overview of your insurance company
              </p>

            </div>

          </div>


          {/* DASHBOARD CARDS */}

          <div className="dashboard-grid">

            {cards.map((card) => {

              const Icon = card.icon;

              return (

                <div
                  className="dashboard-card"
                  key={card.title}
                >

                  <div className="card-icon">

                    <Icon size={24} />

                  </div>


                  <div>

                    <p>
                      {card.title}
                    </p>

                    <h2>
                      {loading
                        ? "..."
                        : card.value}
                    </h2>

                  </div>

                </div>

              );

            })}

          </div>


          {/* QUICK ACTIONS */}

          <div className="dashboard-section">

            <h2>
              Quick Actions
            </h2>


            <div className="quick-actions">

              <a href="/company-admin/users">
                Manage Users
              </a>

              <a href="/company-admin/policies">
                Manage Policy Plans
              </a>

              <a href="/company-admin/claims">
                Review Claims
              </a>

              <a href="/company-admin/surveys">
                Manage Surveys
              </a>

              <a href="/company-admin/settlements">
                Settlements
              </a>

            </div>

          </div>


        </main>

      </div>

    </div>

  );

}


export default Dashboard;