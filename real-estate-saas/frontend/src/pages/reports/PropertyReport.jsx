import { useEffect, useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import { getPropertyReport } from "../../services/reportService";

const PropertyReport = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {
    try {
      const response = await getPropertyReport();
      setReport(response.data);
    } catch (error) {
      console.error("Failed to load property report:", error);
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
        Property Report
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

        <div className="bg-blue-600 text-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">
            Total Properties
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.total_properties ?? 0}
          </p>
        </div>

        <div className="bg-green-600 text-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">
            Available
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.available_properties ?? 0}
          </p>
        </div>

        <div className="bg-yellow-500 text-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">
            Occupied
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.occupied_properties ?? 0}
          </p>
        </div>

        <div className="bg-red-600 text-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">
            Under Maintenance
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.maintenance_properties ?? 0}
          </p>
        </div>

      </div>

    </MainLayout>
  );
};

export default PropertyReport;