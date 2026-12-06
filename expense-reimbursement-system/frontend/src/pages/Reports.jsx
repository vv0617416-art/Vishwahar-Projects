import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function Reports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async () => {
    try {
      const response = await api.get("/dashboard/reports");
      setReport(response.data);
    } catch (error) {
      const message =
        error.response?.data?.detail ||
        "Failed to load expense report";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-600 text-lg">
          Loading report...
        </p>
      </div>
    );
  }

  if (!report) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Expense Reports
          </h1>

          <p className="text-gray-500 mt-2">
            View expense summary and status-wise reports.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-500">
              Total Expenses
            </p>

            <h2 className="text-3xl font-bold text-gray-800 mt-2">
              {report.total_expenses}
            </h2>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-gray-500">
              Total Amount
            </p>

            <h2 className="text-3xl font-bold text-green-600 mt-2">
              ₹{Number(report.total_amount).toFixed(2)}
            </h2>
          </div>

        </div>

        {/* Status Report */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">

          <h2 className="text-xl font-bold text-gray-800 mb-5">
            Status Report
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full">

              <thead>
                <tr className="border-b border-gray-200 text-left">
                  <th className="py-3 px-4 text-gray-600">
                    Status
                  </th>

                  <th className="py-3 px-4 text-gray-600">
                    Count
                  </th>

                  <th className="py-3 px-4 text-gray-600">
                    Amount
                  </th>
                </tr>
              </thead>

              <tbody>
                {report.status_report.map((item) => (
                  <tr
                    key={item.status}
                    className="border-b border-gray-100"
                  >
                    <td className="py-4 px-4 font-semibold text-gray-800">
                      {item.status}
                    </td>

                    <td className="py-4 px-4 text-gray-700">
                      {item.count}
                    </td>

                    <td className="py-4 px-4 font-semibold text-gray-800">
                      ₹{Number(item.amount).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>

        </div>

        {/* Category Report */}
        <div className="bg-white rounded-xl shadow-md p-6">

          <h2 className="text-xl font-bold text-gray-800 mb-5">
            Category Report
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full">

              <thead>
                <tr className="border-b border-gray-200 text-left">
                  <th className="py-3 px-4 text-gray-600">
                    Category
                  </th>

                  <th className="py-3 px-4 text-gray-600">
                    Count
                  </th>

                  <th className="py-3 px-4 text-gray-600">
                    Amount
                  </th>
                </tr>
              </thead>

              <tbody>
                {report.category_report.map((item) => (
                  <tr
                    key={item.category}
                    className="border-b border-gray-100"
                  >
                    <td className="py-4 px-4 font-semibold text-gray-800">
                      {item.category}
                    </td>

                    <td className="py-4 px-4 text-gray-700">
                      {item.count}
                    </td>

                    <td className="py-4 px-4 font-semibold text-gray-800">
                      ₹{Number(item.amount).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>

        </div>

      </div>
    </div>
  );
}

export default Reports;