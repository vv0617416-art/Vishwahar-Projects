import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);

      // Admin Endpoint
      const res = await api.get("/payments/");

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
      <div className="flex justify-center items-center h-64 text-lg">
        Loading...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Payments</h1>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-3">ID</th>
              <th className="text-left p-3">Student ID</th>
              <th className="text-left p-3">Course ID</th>
              <th className="text-left p-3">Amount</th>
              <th className="text-left p-3">Method</th>
              <th className="text-left p-3">Status</th>
              <th className="text-left p-3">Transaction ID</th>
            </tr>
          </thead>

          <tbody>
            {payments.length > 0 ? (
              payments.map((payment) => (
                <tr
                  key={payment.id}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="p-3">{payment.id}</td>

                  <td className="p-3">
                    {payment.student_id}
                  </td>

                  <td className="p-3">
                    {payment.course_id}
                  </td>

                  <td className="p-3 font-medium">
                    ₹ {payment.amount}
                  </td>

                  <td className="p-3">
                    {payment.payment_method}
                  </td>

                  <td className="p-3">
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

                  <td className="p-3">
                    {payment.transaction_id}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="7"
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

export default Payments;