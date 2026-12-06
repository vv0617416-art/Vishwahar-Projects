import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import api from "../api/axios";
import Layout from "../components/Layout";
import DashboardCharts from "../components/DashboardCharts";

function Dashboard() {
  const [role, setRole] = useState("");
  const [data, setData] = useState({});

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) return;

      const decoded = jwtDecode(token);

      setRole(decoded.role);

      let response;

      if (decoded.role === "admin") {
        response = await api.get("/dashboard/admin");
      } else if (decoded.role === "doctor") {
        response = await api.get("/dashboard/doctor");
      } else if (decoded.role === "patient") {
        response = await api.get("/dashboard/patient");
      }

      setData(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl font-bold text-blue-600 mb-10">
          Dashboard
        </h1>

        {role === "admin" && (
          <>
            <div className="flex flex-wrap gap-6">
              <div className="bg-white shadow-lg rounded-xl p-6 w-64 hover:shadow-2xl transition">
                <h3 className="text-gray-500 text-sm">
                  Total Doctors
                </h3>

                <h2 className="text-4xl font-bold mt-2">
                  {data.total_doctors}
                </h2>
              </div>

              <div className="bg-white shadow-lg rounded-xl p-6 w-64 hover:shadow-2xl transition">
                <h3 className="text-gray-500 text-sm">
                  Total Patients
                </h3>

                <h2 className="text-4xl font-bold mt-2">
                  {data.total_patients}
                </h2>
              </div>

              <div className="bg-white shadow-lg rounded-xl p-6 w-64 hover:shadow-2xl transition">
                <h3 className="text-gray-500 text-sm">
                  Total Appointments
                </h3>

                <h2 className="text-4xl font-bold mt-2">
                  {data.total_appointments}
                </h2>
              </div>

              <div className="bg-white shadow-lg rounded-xl p-6 w-64 hover:shadow-2xl transition">
                <h3 className="text-gray-500 text-sm">
                  Total Revenue
                </h3>

                <h2 className="text-4xl font-bold text-green-600 mt-2">
                  ₹{data.total_revenue}
                </h2>
              </div>
            </div>

            <div className="mt-10">
              <DashboardCharts data={data} />
            </div>
          </>
        )}

        {role === "doctor" && (
          <div className="flex flex-wrap gap-6">
            <div className="bg-white shadow-lg rounded-xl p-6 w-64">
              <h3 className="text-gray-500 text-sm">
                Total Appointments
              </h3>

              <h2 className="text-4xl font-bold mt-2">
                {data.appointments}
              </h2>
            </div>

            <div className="bg-white shadow-lg rounded-xl p-6 w-64">
              <h3 className="text-gray-500 text-sm">
                Completed
              </h3>

              <h2 className="text-4xl font-bold mt-2">
                {data.completed}
              </h2>
            </div>
          </div>
        )}

        {role === "patient" && (
          <div className="bg-white shadow-lg rounded-xl p-6 w-64">
            <h3 className="text-gray-500 text-sm">
              Upcoming Appointments
            </h3>

            <h2 className="text-4xl font-bold mt-2">
              {data.upcoming_appointments}
            </h2>
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Dashboard;