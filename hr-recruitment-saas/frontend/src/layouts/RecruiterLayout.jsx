import { Outlet } from "react-router-dom";
import RecruiterSidebar from "../components/RecruiterSidebar";

function RecruiterLayout() {
  return (
    <div className="dashboard-layout">
      <RecruiterSidebar />

      <main className="dashboard-content">
        <Outlet />
      </main>
    </div>
  );
}

export default RecruiterLayout;