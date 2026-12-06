import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../services/api";

function RecentPayments() {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    fetchRecentPayments();
  }, []);

  const fetchRecentPayments = async () => {
    try {
      // Swagger-ல் உள்ள ஒரே dashboard endpoint
      const res = await api.get("/dashboard/admin");

      // Backend response-ல் recent_payments இருந்தால் பயன்படுத்தும்
      setPayments(res.data.recent_payments || []);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load recent payments"
      );
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-2xl font-semibold mb-6">
        Recent Payments
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b">
            <tr className="text-left">
              <th className="py-3">Student</th>
              <th>Course</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {payments.length > 0 ? (
              payments.map((payment, index) => (
                <tr
                  key={payment.id || index}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="py-3 font-medium">
                    {payment.student || "-"}
                  </td>

                  <td>{payment.course || "-"}</td>

                  <td>₹ {payment.amount || 0}</td>

                  <td>
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        payment.status === "Paid"
                          ? "bg-green-100 text-green-700"
                          : payment.status === "Pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {payment.status || "Pending"}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="text-center py-6 text-gray-500"
                >
                  No Recent Payments Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RecentPayments;