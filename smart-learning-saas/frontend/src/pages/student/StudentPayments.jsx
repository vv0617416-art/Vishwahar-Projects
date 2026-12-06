import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";

function StudentPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const res = await api.get("/payments/my");
      setPayments(res.data || []);
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to load payments"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <h2 className="text-2xl font-bold">Loading...</h2>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h1 className="text-3xl font-bold mb-6">
        Payment History
      </h1>

      <div className="overflow-x-auto">
        <table className="min-w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3">Payment ID</th>
              <th className="border p-3">Course ID</th>
              <th className="border p-3">Amount</th>
              <th className="border p-3">Method</th>
              <th className="border p-3">Transaction ID</th>
              <th className="border p-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {payments.length > 0 ? (
              payments.map((payment) => (
                <tr
                  key={payment.id}
                  className="hover:bg-gray-50"
                >
                  <td className="border p-3">
                    {payment.id}
                  </td>

                  <td className="border p-3">
                    {payment.course_id}
                  </td>

                  <td className="border p-3">
                    ₹ {payment.amount}
                  </td>

                  <td className="border p-3">
                    {payment.payment_method}
                  </td>

                  <td className="border p-3">
                    {payment.transaction_id}
                  </td>

                  <td className="border p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        payment.payment_status === "success"
                          ? "bg-green-100 text-green-700"
                          : payment.payment_status === "pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {payment.payment_status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="6"
                  className="text-center py-6 text-gray-500"
                >
                  No Payments Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default StudentPayments;