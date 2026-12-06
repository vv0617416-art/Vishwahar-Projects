import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import api from "../services/api";

export default function AdminDashboard() {

  const [stats, setStats] = useState({
    total_clients: 0,
    total_lawyers: 0,
    total_revenue: 0,
    active_cases: 0
  });

  useEffect(() => {

    fetchDashboard();

  }, []);

  const fetchDashboard = async () => {

    try {

      const token =
        localStorage.getItem("token");

      const res = await api.get(
        "/admin/dashboard",
        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      setStats(
        res.data
      );

    } catch (err) {

      console.log(err);

    }

  };

  return (
    <div className="min-h-screen bg-red-100">

      <Navbar />

      <div className="max-w-7xl mx-auto p-8">

        <h1 className="text-4xl font-bold mb-8">
          Admin Dashboard
        </h1>

        <div className="grid md:grid-cols-4 gap-6">

          <div className="bg-white p-6 rounded-xl shadow">

            <h2 className="text-lg font-semibold">
              Total Clients
            </h2>

            <p className="text-4xl mt-4 text-blue-600">
              {stats.total_clients}
            </p>

          </div>

          <div className="bg-white p-6 rounded-xl shadow">

            <h2 className="text-lg font-semibold">
              Total Lawyers
            </h2>

            <p className="text-4xl mt-4 text-green-600">
              {stats.total_lawyers}
            </p>

          </div>

          <div className="bg-white p-6 rounded-xl shadow">

            <h2 className="text-lg font-semibold">
              Total Revenue
            </h2>

            <p className="text-4xl mt-4 text-purple-600">
              ${stats.total_revenue}
            </p>

          </div>

          <div className="bg-white p-6 rounded-xl shadow">

            <h2 className="text-lg font-semibold">
              Active Cases
            </h2>

            <p className="text-4xl mt-4 text-red-600">
              {stats.active_cases}
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}