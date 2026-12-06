import { Outlet } from "react-router-dom";
import HRSidebar from "../components/HRSidebar";

function HRLayout() {
  return (
    <div className="dashboard-layout">

      <HRSidebar />

      <main className="dashboard-content">
        <Outlet />
      </main>

    </div>
  );
}

export default HRLayout;