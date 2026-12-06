import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import api from "../services/api";

import "./Reports.css";

function Reports() {
  const [report, setReport] = useState({
    total_vehicles: 0,
    total_services: 0,
    completed_services: 0,
    pending_services: 0,
    total_invoices: 0,
    total_payments: 0,
    total_revenue: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await api.get("/reports/summary", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setReport(response.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get("/reports/pdf", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", "garage_report.pdf");

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      toast.error("Failed to download PDF");
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <h2>Loading Reports...</h2>
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <div className="reports-layout">
        <Sidebar />

        <div className="reports-content">

          <div className="reports-header">
            <div>
              <h1>Reports</h1>
              <p>Vehicle Service Reports</p>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                className="refresh-btn"
                onClick={fetchReport}
              >
                Refresh
              </button>

              <button
                className="pdf-btn"
                onClick={downloadPDF}
              >
                📄 Download PDF
              </button>
            </div>
          </div>

          <div className="reports-grid">

            <div className="report-card">
              <h3>Total Vehicles</h3>
              <h2>{report.total_vehicles}</h2>
            </div>

            <div className="report-card">
              <h3>Total Services</h3>
              <h2>{report.total_services}</h2>
            </div>

            <div className="report-card completed">
              <h3>Completed Services</h3>
              <h2>{report.completed_services}</h2>
            </div>

            <div className="report-card pending">
              <h3>Pending Services</h3>
              <h2>{report.pending_services}</h2>
            </div>

            <div className="report-card">
              <h3>Total Invoices</h3>
              <h2>{report.total_invoices}</h2>
            </div>

            <div className="report-card">
              <h3>Total Payments</h3>
              <h2>{report.total_payments}</h2>
            </div>

            <div className="report-card revenue">
              <h3>Total Revenue</h3>
              <h2>₹{report.total_revenue}</h2>
            </div>

          </div>

          <div className="report-summary">

            <h2>Report Summary</h2>

            <div className="summary-row">
              <span>Total Vehicles</span>
              <strong>{report.total_vehicles}</strong>
            </div>

            <div className="summary-row">
              <span>Total Services</span>
              <strong>{report.total_services}</strong>
            </div>

            <div className="summary-row">
              <span>Completed Services</span>
              <strong>{report.completed_services}</strong>
            </div>

            <div className="summary-row">
              <span>Pending Services</span>
              <strong>{report.pending_services}</strong>
            </div>

            <div className="summary-row">
              <span>Total Revenue</span>
              <strong>₹{report.total_revenue}</strong>
            </div>

          </div>

        </div>
      </div>
    </>
  );
}

export default Reports;