import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

function MainLayout() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f7fb",
      }}
    >
      {/* ==============================
          Top Navbar
      ============================== */}

      <Navbar />

      {/* ==============================
          Sidebar + Main Content
      ============================== */}

      <div
        style={{
          display: "flex",
          minHeight: "calc(100vh - 70px)",
        }}
      >
        {/* Sidebar */}

        <Sidebar />

        {/* Main Content */}

        <main
          style={{
            flex: 1,
            minWidth: 0,
            padding: "30px",
            overflowX: "auto",
          }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;