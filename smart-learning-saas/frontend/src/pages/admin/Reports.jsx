import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";

function Reports() {
  const [reports, setReports] = useState({
    total_students: 0,
    total_instructors: 0,
    total_courses: 0,
    total_enrollments: 0,
    total_assignments: 0,
    total_certificates: 0,
    completed_payments: 0,
    total_revenue: 0,
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      // Swagger Endpoint
      const res = await api.get("/reports/dashboard-summary");
      setReports(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to load reports"
      );
    }
  };

  const downloadPdf = (type) => {
    window.open(
      `http://localhost:8000/reports/${type}/pdf`,
      "_blank"
    );
  };

  const cards = [
    {
      title: "Students",
      value: reports.total_students,
    },
    {
      title: "Instructors",
      value: reports.total_instructors,
    },
    {
      title: "Courses",
      value: reports.total_courses,
    },
    {
      title: "Enrollments",
      value: reports.total_enrollments,
    },
    {
      title: "Assignments",
      value: reports.total_assignments,
    },
    {
      title: "Certificates",
      value: reports.total_certificates,
    },
    {
      title: "Completed Payments",
      value: reports.completed_payments,
    },
    {
      title: "Revenue",
      value: `₹ ${reports.total_revenue}`,
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">
        Reports & Analytics
      </h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div
            key={card.title}
            className="bg-white rounded-xl shadow-md p-6"
          >
            <h3 className="text-gray-500 text-sm">
              {card.title}
            </h3>

            <h2 className="text-3xl font-bold mt-2">
              {card.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Report Summary */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">
          Dashboard Summary
        </h2>

        <table className="w-full border-collapse">
          <tbody>
            <tr className="border-b">
              <td className="p-3 font-medium">
                Total Students
              </td>
              <td className="p-3">
                {reports.total_students}
              </td>
            </tr>

            <tr className="border-b">
              <td className="p-3 font-medium">
                Total Instructors
              </td>
              <td className="p-3">
                {reports.total_instructors}
              </td>
            </tr>

            <tr className="border-b">
              <td className="p-3 font-medium">
                Total Courses
              </td>
              <td className="p-3">
                {reports.total_courses}
              </td>
            </tr>

            <tr className="border-b">
              <td className="p-3 font-medium">
                Total Enrollments
              </td>
              <td className="p-3">
                {reports.total_enrollments}
              </td>
            </tr>

            <tr className="border-b">
              <td className="p-3 font-medium">
                Total Assignments
              </td>
              <td className="p-3">
                {reports.total_assignments}
              </td>
            </tr>

            <tr className="border-b">
              <td className="p-3 font-medium">
                Total Certificates
              </td>
              <td className="p-3">
                {reports.total_certificates}
              </td>
            </tr>

            <tr className="border-b">
              <td className="p-3 font-medium">
                Completed Payments
              </td>
              <td className="p-3">
                {reports.completed_payments}
              </td>
            </tr>

            <tr>
              <td className="p-3 font-medium">
                Total Revenue
              </td>
              <td className="p-3 font-bold text-green-600">
                ₹ {reports.total_revenue}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* PDF Reports */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">
          Download Reports
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => downloadPdf("students")}
            className="bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg"
          >
            Students PDF
          </button>

          <button
            onClick={() => downloadPdf("courses")}
            className="bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg"
          >
            Courses PDF
          </button>

          <button
            onClick={() => downloadPdf("payments")}
            className="bg-yellow-600 hover:bg-yellow-700 text-white py-2 rounded-lg"
          >
            Payments PDF
          </button>

          <button
            onClick={() => downloadPdf("certificates")}
            className="bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg"
          >
            Certificates PDF
          </button>
        </div>
      </div>
    </div>
  );
}

export default Reports;