import { useEffect, useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import { getLeaseReport } from "../../services/reportService";

const LeaseReport = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {
    try {
      const response = await getLeaseReport();
      setReport(response.data);
    } catch (error) {
      console.error("Failed to load lease report:", error);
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
        Lease Report
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

        <div className="bg-blue-600 text-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">
            Total Leases
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.total_leases ?? 0}
          </p>
        </div>

        <div className="bg-green-600 text-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">
            Active Leases
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.active_leases ?? 0}
          </p>
        </div>

        <div className="bg-yellow-500 text-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">
            Expired Leases
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.expired_leases ?? 0}
          </p>
        </div>

        <div className="bg-indigo-600 text-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">
            Renewed Leases
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.renewed_leases ?? 0}
          </p>
        </div>

        <div className="bg-red-600 text-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">
            Terminated Leases
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.terminated_leases ?? 0}
          </p>
        </div>

      </div>

    </MainLayout>
  );
};

export default LeaseReport;