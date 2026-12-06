import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function Dashboard() {

  const role = localStorage.getItem("role");

  const [loading, setLoading] = useState(true);

  const [dashboard, setDashboard] = useState({
    total_users: 0,
    total_hospitals: 0,
    total_departments: 0,
    total_doctors: 0,
    total_patients: 0,
    total_appointments: 0,
    total_medical_records: 0,
    total_prescriptions: 0,
    total_lab_tests: 0,
    total_medicines: 0,
    total_invoices: 0,
    total_payments: 0,
    total_subscriptions: 0,
    total_revenue: 0,
  });

  const fetchDashboard = async () => {

    try {

      setLoading(true);

      const res = await api.get("/dashboard");

      setDashboard(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load dashboard"
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  let cards = [];

  if (role === "Super Admin") {

    cards = [
      {
        title: "Users",
        value: dashboard.total_users,
        color: "#2563eb",
      },
      {
        title: "Hospitals",
        value: dashboard.total_hospitals,
        color: "#059669",
      },
      {
        title: "Subscriptions",
        value: dashboard.total_subscriptions,
        color: "#7c3aed",
      },
      {
        title: "Revenue",
        value: `₹ ${dashboard.total_revenue}`,
        color: "#16a34a",
      },
    ];

  }

  else if (role === "Hospital Admin") {

    cards = [
      {
        title: "Departments",
        value: dashboard.total_departments,
        color: "#ea580c",
      },
      {
        title: "Doctors",
        value: dashboard.total_doctors,
        color: "#7c3aed",
      },
      {
        title: "Patients",
        value: dashboard.total_patients,
        color: "#0891b2",
      },
      {
        title: "Appointments",
        value: dashboard.total_appointments,
        color: "#dc2626",
      },
      {
        title: "Medical Records",
        value: dashboard.total_medical_records,
        color: "#4f46e5",
      },
      {
        title: "Prescriptions",
        value: dashboard.total_prescriptions,
        color: "#16a34a",
      },
      {
        title: "Lab Tests",
        value: dashboard.total_lab_tests,
        color: "#9333ea",
      },
      {
        title: "Medicines",
        value: dashboard.total_medicines,
        color: "#ca8a04",
      },
      {
        title: "Invoices",
        value: dashboard.total_invoices,
        color: "#db2777",
      },
      {
        title: "Payments",
        value: dashboard.total_payments,
        color: "#0d9488",
      },
      {
        title: "Revenue",
        value: `₹ ${dashboard.total_revenue}`,
        color: "#16a34a",
      },
    ];

  }

  else if (role === "Doctor") {

    cards = [
      {
        title: "Appointments",
        value: dashboard.total_appointments,
        color: "#dc2626",
      },
      {
        title: "Medical Records",
        value: dashboard.total_medical_records,
        color: "#4f46e5",
      },
      {
        title: "Prescriptions",
        value: dashboard.total_prescriptions,
        color: "#16a34a",
      },
      {
        title: "Lab Tests",
        value: dashboard.total_lab_tests,
        color: "#9333ea",
      },
    ];

  }

  else if (role === "Receptionist") {

    cards = [
      {
        title: "Patients",
        value: dashboard.total_patients,
        color: "#0891b2",
      },
      {
        title: "Appointments",
        value: dashboard.total_appointments,
        color: "#dc2626",
      },
      {
        title: "Invoices",
        value: dashboard.total_invoices,
        color: "#db2777",
      },
      {
        title: "Payments",
        value: dashboard.total_payments,
        color: "#0d9488",
      },
    ];

  }

  else if (role === "Lab Technician") {

    cards = [
      {
        title: "Lab Tests",
        value: dashboard.total_lab_tests,
        color: "#9333ea",
      },
    ];

  }

  else if (role === "Pharmacist") {

    cards = [
      {
        title: "Medicines",
        value: dashboard.total_medicines,
        color: "#ca8a04",
      },
      {
        title: "Prescriptions",
        value: dashboard.total_prescriptions,
        color: "#16a34a",
      },
    ];

  }

  else if (role === "Patient") {

    cards = [
      {
        title: "Appointments",
        value: dashboard.total_appointments,
        color: "#dc2626",
      },
      {
        title: "Prescriptions",
        value: dashboard.total_prescriptions,
        color: "#16a34a",
      },
      {
        title: "Lab Tests",
        value: dashboard.total_lab_tests,
        color: "#9333ea",
      },
      {
        title: "Invoices",
        value: dashboard.total_invoices,
        color: "#db2777",
      },
      {
        title: "Payments",
        value: dashboard.total_payments,
        color: "#0d9488",
      },
    ];

  }

  return (
    <div className="p-6">

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "25px",
        }}
      >
        <h1
          style={{
            fontSize: "30px",
            fontWeight: "bold",
          }}
        >
          Dashboard
        </h1>

        <button
          onClick={fetchDashboard}
          style={{
            padding: "10px 18px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Refresh
        </button>

      </div>

      {loading ? (

        <div
          style={{
            textAlign: "center",
            padding: "60px",
            fontSize: "20px",
            fontWeight: "bold",
          }}
        >
          Loading Dashboard...
        </div>

      ) : (

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(220px,1fr))",
            gap: "20px",
          }}
        >

          {cards.map((card) => (

            <div
              key={card.title}
              style={{
                background: "#fff",
                borderRadius: "12px",
                padding: "25px",
                boxShadow:
                  "0 2px 10px rgba(0,0,0,0.08)",
                borderLeft: `6px solid ${card.color}`,
              }}
            >

              <h3
                style={{
                  margin: 0,
                  color: "#6b7280",
                  fontSize: "15px",
                }}
              >
                {card.title}
              </h3>

              <h1
                style={{
                  marginTop: "15px",
                  color: card.color,
                  fontSize: "34px",
                  fontWeight: "bold",
                }}
              >
                {card.value}
              </h1>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}

export default Dashboard;