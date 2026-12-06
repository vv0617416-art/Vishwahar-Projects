import { useEffect, useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import { getTenantReport } from "../../services/reportService";

const TenantReport = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {
    try {
      const response = await getTenantReport();
      setReport(response.data);
    } catch (error) {
      console.error("Failed to load tenant report:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <h2 className="text-2xl font-bold">
          Loading...
        </h2>
      </MainLayout>
    );
  }

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-8">
        Tenant Report
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

        <div className="bg-blue-600 text-white rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold">
            Total Tenants
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.total_tenants ?? 0}
          </p>
        </div>

        <div className="bg-green-600 text-white rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold">
            Active Leases
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.active_leases ?? 0}
          </p>
        </div>

        <div className="bg-yellow-500 text-white rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold">
            Pending Applications
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.pending_applications ?? 0}
          </p>
        </div>

        <div className="bg-indigo-600 text-white rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold">
            Approved Applications
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.approved_applications ?? 0}
          </p>
        </div>

        <div className="bg-red-600 text-white rounded-xl p-6 shadow-lg">
          <h2 className="text-lg font-semibold">
            Rejected Applications
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.rejected_applications ?? 0}
          </p>
        </div>

      </div>

    </MainLayout>
  );
};

export default TenantReport;