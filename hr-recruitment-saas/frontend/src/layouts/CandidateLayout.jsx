import { Outlet } from "react-router-dom";
import CandidateSidebar from "../components/CandidateSidebar";

function CandidateLayout() {
  return (
    <div className="dashboard-layout">

      <CandidateSidebar />

      <main className="dashboard-content">
        <Outlet />
      </main>

    </div>
  );
}

export default CandidateLayout;