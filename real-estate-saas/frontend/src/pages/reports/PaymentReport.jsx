import { useEffect, useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import { getPaymentReport } from "../../services/reportService";

const PaymentReport = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {
    try {
      const response = await getPaymentReport();
      setReport(response.data);
    } catch (error) {
      console.error("Failed to load payment report:", error);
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
        Payment Report
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

        <div className="bg-blue-600 text-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">
            Total Payments
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.total_payments ?? 0}
          </p>
        </div>

        <div className="bg-green-600 text-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">
            Paid Payments
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.paid_payments ?? 0}
          </p>
        </div>

        <div className="bg-yellow-500 text-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">
            Pending Payments
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.pending_payments ?? 0}
          </p>
        </div>

        <div className="bg-red-600 text-white rounded-xl p-6 shadow">
          <h2 className="text-lg font-semibold">
            Refunded Payments
          </h2>

          <p className="text-4xl font-bold mt-4">
            {report?.refunded_payments ?? 0}
          </p>
        </div>

        <div className="bg-indigo-600 text-white rounded-xl p-6 shadow md:col-span-2 xl:col-span-2">
          <h2 className="text-lg font-semibold">
            Total Revenue
          </h2>

          <p className="text-4xl font-bold mt-4">
            ₹ {report?.total_revenue ?? 0}
          </p>
        </div>

      </div>

    </MainLayout>
  );
};

export default PaymentReport;