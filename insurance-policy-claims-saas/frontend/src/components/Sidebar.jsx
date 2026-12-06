import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  FileText,
  ClipboardCheck,
  Wallet,
  LogOut,
  ShoppingCart,
  RefreshCw
} from "lucide-react";


function Sidebar() {

  const role = localStorage.getItem("role");


  const logout = () => {

    localStorage.clear();

    window.location.href = "/login";

  };


  return (

    <aside className="sidebar">


      {/* LOGO */}

      <div className="sidebar-logo">

        <div className="logo-icon">
          IS
        </div>

        <div>

          <h2>
            Insurance SaaS
          </h2>

          <span>

            {role === "customer"
              ? "Customer"
              : role === "agent"
              ? "Agent"
              : role === "surveyor"
              ? "Surveyor"
              : role === "super_admin"
              ? "Super Admin"
              : "Company Admin"}

          </span>

        </div>

      </div>


      {/* MENU */}

      <nav className="sidebar-menu">


        {/* =========================
            COMPANY ADMIN
        ========================= */}

        {role === "company_admin" && (

          <>

            <a href="/company-admin">

              <LayoutDashboard size={19} />

              Dashboard

            </a>


            <a href="/company-admin/users">

              <Users size={19} />

              Users

            </a>


            <a href="/company-admin/policies">

              <ShieldCheck size={19} />

              Policy Plans

            </a>


            <a href="/company-admin/claims">

              <FileText size={19} />

              Claims

            </a>


            <a href="/company-admin/surveys">

              <ClipboardCheck size={19} />

              Surveys

            </a>


            <a href="/company-admin/settlements">

              <Wallet size={19} />

              Settlements

            </a>

          </>

        )}


        {/* =========================
            CUSTOMER
        ========================= */}

        {role === "customer" && (

          <>

            <a href="/customer">

              <LayoutDashboard size={19} />

              Dashboard

            </a>


            <a href="/customer/policies">

              <ShieldCheck size={19} />

              My Policies

            </a>


            <a href="/customer/purchase-policy">

              <ShoppingCart size={19} />

              Purchase Policy

            </a>


            <a href="/customer/claims">

              <FileText size={19} />

              My Claims

            </a>


            <a href="/customer/identity">

              <FileText size={19} />

              Identity Document

            </a>

          </>

        )}


        {/* =========================
            SURVEYOR
        ========================= */}

        {role === "surveyor" && (

          <>

            <a href="/surveyor">

              <LayoutDashboard size={19} />

              Dashboard

            </a>

          </>

        )}


        {/* =========================
            AGENT
        ========================= */}

        {role === "agent" && (

          <>

            <a href="/agent">

              <LayoutDashboard size={19} />

              Dashboard

            </a>


            <a href="/agent/customers">

              <Users size={19} />

              Customers

            </a>


            <a href="/agent/policy-plans">

              <ShieldCheck size={19} />

              Policy Plans

            </a>


            <a href="/agent/sell-policy">

              <ShoppingCart size={19} />

              Sell Policy

            </a>


            <a href="/agent/renewals">

              <RefreshCw size={19} />

              Renewals

            </a>


            <a href="/agent/claims">

              <FileText size={19} />

              Claims

            </a>

          </>

        )}


        {/* =========================
            SUPER ADMIN
        ========================= */}

        {role === "super_admin" && (

          <>

            <a href="/super-admin">

              <LayoutDashboard size={19} />

              Dashboard

            </a>

          </>

        )}

      </nav>


      {/* LOGOUT */}

      <button
        className="logout-btn"
        onClick={logout}
      >

        <LogOut size={19} />

        Logout

      </button>


    </aside>

  );

}


export default Sidebar;