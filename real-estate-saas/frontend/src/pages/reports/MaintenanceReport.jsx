import { useEffect, useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import { getMaintenanceReport } from "../../services/reportService";

const MaintenanceReport = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {
    try {
      const response = await getMaintenanceReport();
      setReport(response.data);
    } catch (error) {
      console.error("Failed to load maintenance report:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <h2 className="text-2xl font-bold">Loading...</h2>
      </MainLayout>
    );
  }

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-8">
        Maintenance Report
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

        <div className="bg-blue-600 text-white rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold">
            Total Requests
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.total_requests ?? 0}
          </p>
        </div>

        <div className="bg-red-600 text-white rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold">
            Open Requests
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.open_requests ?? 0}
          </p>
        </div>

        <div className="bg-indigo-600 text-white rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold">
            Assigned
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.assigned_requests ?? 0}
          </p>
        </div>

        <div className="bg-yellow-500 text-white rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold">
            In Progress
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.in_progress_requests ?? 0}
          </p>
        </div>

        <div className="bg-green-600 text-white rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold">
            Completed
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.completed_requests ?? 0}
          </p>
        </div>

        <div className="bg-gray-700 text-white rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold">
            Closed
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.closed_requests ?? 0}
          </p>
        </div>

      </div>

    </MainLayout>
  );
};

export default MaintenanceReport;