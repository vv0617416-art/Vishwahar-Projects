import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function Reports() {
  const [revenue, setRevenue] = useState({});
  const [appointments, setAppointments] = useState({});
  const [doctors, setDoctors] = useState({});
  const [patients, setPatients] = useState({});

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const revenueRes = await api.get(
        "/reports/revenue"
      );

      const appointmentRes = await api.get(
        "/reports/appointments"
      );

      const doctorRes = await api.get(
        "/reports/doctors"
      );

      const patientRes = await api.get(
        "/reports/patients"
      );

      setRevenue(revenueRes.data);
      setAppointments(appointmentRes.data);
      setDoctors(doctorRes.data);
      setPatients(patientRes.data);

    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <Navbar />

      <h1 className="text-5xl font-bold text-blue-600 mb-8">
        Reports
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

        <div className="bg-white shadow-lg rounded-xl p-6">
          <h3 className="text-gray-500 text-sm">
            Revenue Report
          </h3>

          <h2 className="text-4xl font-bold text-green-600 mt-2">
            ₹{revenue.total_revenue || 0}
          </h2>
        </div>

        <div className="bg-white shadow-lg rounded-xl p-6">
          <h3 className="text-gray-500 text-sm">
            Doctor Report
          </h3>

          <h2 className="text-4xl font-bold mt-2">
            {doctors.total_doctors || 0}
          </h2>
        </div>

        <div className="bg-white shadow-lg rounded-xl p-6">
          <h3 className="text-gray-500 text-sm">
            Patient Report
          </h3>

          <h2 className="text-4xl font-bold mt-2">
            {patients.total_patients || 0}
          </h2>
        </div>

        <div className="bg-white shadow-lg rounded-xl p-6">
          <h3 className="text-gray-500 text-sm">
            Appointment Report
          </h3>

          <h2 className="text-4xl font-bold mt-2">
            {appointments.total || 0}
          </h2>
        </div>

      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">

        <div className="bg-white shadow-lg rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-2">
            Total Appointments
          </h3>

          <p className="text-3xl font-bold text-blue-600">
            {appointments.total || 0}
          </p>
        </div>

        <div className="bg-white shadow-lg rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-2">
            Completed
          </h3>

          <p className="text-3xl font-bold text-green-600">
            {appointments.completed || 0}
          </p>
        </div>

        <div className="bg-white shadow-lg rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-2">
            Scheduled
          </h3>

          <p className="text-3xl font-bold text-yellow-500">
            {appointments.scheduled || 0}
          </p>
        </div>

      </div>
    </div>
  );
}

export default Reports;