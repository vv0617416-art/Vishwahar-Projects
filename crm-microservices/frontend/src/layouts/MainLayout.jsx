
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main>
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white px-5 py-4 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} CRM Hub. All rights reserved.
      </footer>
    </div>
  );
}
