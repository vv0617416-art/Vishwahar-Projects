import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import api from "../services/api";

export default function LawyerDashboard() {

  const [consultations, setConsultations] =
    useState([]);

  const [cases, setCases] =
    useState([]);

  const [invoices, setInvoices] =
    useState([]);

  useEffect(() => {

    fetchDashboardData();

  }, []);

  const fetchDashboardData = async () => {

    try {

      const token =
        localStorage.getItem("token");

      const consultationRes =
        await api.get(
          "/consultations/lawyer",
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      const caseRes =
        await api.get(
          "/cases/assigned",
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      const invoiceRes =
        await api.get(
          "/invoices/lawyer",
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      setConsultations(
        consultationRes.data
      );

      setCases(
        caseRes.data
      );

      setInvoices(
        invoiceRes.data
      );

    } catch (err) {

      console.log(err);

    }

  };

  return (
    <div className="min-h-screen bg-gray-100">

      <Navbar />

      <div className="max-w-7xl mx-auto p-8">

        <h1 className="text-4xl font-bold mb-8">
          Lawyer Dashboard
        </h1>

        <div className="grid md:grid-cols-3 gap-6">

          <div className="bg-white p-6 rounded-xl shadow">

            <h2 className="text-xl font-semibold">
              Today's Consultations
            </h2>

            <p className="text-4xl mt-4 text-blue-600">
              {consultations.length}
            </p>

          </div>

          <div className="bg-white p-6 rounded-xl shadow">

            <h2 className="text-xl font-semibold">
              Active Cases
            </h2>

            <p className="text-4xl mt-4 text-green-600">
              {cases.length}
            </p>

          </div>

          <div className="bg-white p-6 rounded-xl shadow">

            <h2 className="text-xl font-semibold">
              Generated Invoices
            </h2>

            <p className="text-4xl mt-4 text-purple-600">
              {invoices.length}
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}