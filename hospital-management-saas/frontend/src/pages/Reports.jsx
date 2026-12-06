import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function Reports() {
  const [loading, setLoading] = useState(true);

  const [reportType, setReportType] = useState("revenue");

  const [report, setReport] = useState({});

  const fetchReport = async (type) => {
    try {

      setLoading(true);

      const res = await api.get(
        `/reports/${type}`
      );

      setReport(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load report"
      );

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    fetchReport(reportType);
  }, [reportType]);

  const downloadPDF = () => {
    window.open(
      `http://localhost:8000/reports/${reportType}/pdf`,
      "_blank"
    );
  };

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
          Reports
        </h1>

        <button
          onClick={downloadPDF}
          style={{
            padding: "10px 18px",
            background: "#16a34a",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Download PDF
        </button>

      </div>

      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "25px",
          flexWrap: "wrap",
        }}
      >
        <button onClick={() => setReportType("revenue")}>
          Revenue
        </button>

        <button onClick={() => setReportType("appointments")}>
          Appointments
        </button>

        <button onClick={() => setReportType("patients")}>
          Patients
        </button>

        <button onClick={() => setReportType("doctors")}>
          Doctors
        </button>

      </div>

      {loading ? (

        <div
          style={{
            textAlign: "center",
            padding: "50px",
            fontSize: "20px",
            fontWeight: "bold",
          }}
        >
          Loading Report...
        </div>

      ) : (

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "20px",
          }}
        >
          {Object.entries(report).map(
            ([key, value]) => (

              <div
                key={key}
                style={{
                  background: "#fff",
                  borderRadius: "10px",
                  padding: "25px",
                  boxShadow:
                    "0 2px 8px rgba(0,0,0,0.1)",
                  borderLeft:
                    "5px solid #2563eb",
                }}
              >
                <h3
                  style={{
                    color: "#6b7280",
                    marginBottom: "10px",
                    textTransform: "capitalize",
                  }}
                >
                  {key.replace(/_/g, " ")}
                </h3>

                <h1
                  style={{
                    color: "#2563eb",
                    fontSize: "34px",
                    fontWeight: "bold",
                    margin: 0,
                  }}
                >
                  {value}
                </h1>

              </div>

            )
          )}
        </div>

      )}

    </div>
  );
}

export default Reports;