import { Outlet } from "react-router-dom";
import InstructorSidebar from "../components/InstructorSidebar";
import Navbar from "../components/Navbar";

function InstructorLayout() {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <InstructorSidebar />

      <div className="flex-1 flex flex-col">
        <Navbar />

        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default InstructorLayout;