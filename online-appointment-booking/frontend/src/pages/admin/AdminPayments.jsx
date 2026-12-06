import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../services/api";

function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      const response = await api.get(
        "/admin/payments?page=1&limit=10"
      );

      setPayments(response.data.items || []);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to load payments"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <p className="text-lg text-slate-600">
          Loading payments...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 px-6 py-10">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">
            Payment Management
          </h1>

          <p className="mt-2 text-slate-500">
            View customer payment details
          </p>
        </div>

        {/* Payment Table */}
        <div className="bg-white rounded-xl shadow overflow-hidden">

          <div className="overflow-x-auto">
            <table className="w-full">

              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                    Payment ID
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                    Appointment
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                    Customer
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                    Service
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                    Amount
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                    Status
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                    Payment Date
                  </th>
                </tr>
              </thead>

              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-5 py-10 text-center text-slate-500"
                    >
                      No payments found
                    </td>
                  </tr>
                ) : (
                  payments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="border-b last:border-b-0 hover:bg-slate-50"
                    >

                      {/* Payment ID */}
                      <td className="px-5 py-4 text-sm text-slate-700">
                        #{payment.id}
                      </td>

                      {/* Appointment ID */}
                      <td className="px-5 py-4 text-sm text-slate-700">
                        #{payment.appointment_id}
                      </td>

                      {/* Customer */}
                      <td className="px-5 py-4">
                        <div className="font-medium text-slate-800">
                          {payment.customer_name}
                        </div>

                        <div className="text-sm text-slate-500">
                          {payment.customer_email}
                        </div>
                      </td>

                      {/* Service */}
                      <td className="px-5 py-4 text-sm text-slate-700">
                        {payment.service_name}
                      </td>

                      {/* Amount */}
                      <td className="px-5 py-4 text-sm font-semibold text-slate-800">
                        ₹{payment.amount}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                            payment.status === "SUCCESS"
                              ? "bg-green-100 text-green-700"
                              : payment.status === "FAILED"
                              ? "bg-red-100 text-red-700"
                              : payment.status === "REFUNDED"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {payment.status}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {new Date(
                          payment.created_at
                        ).toLocaleString()}
                      </td>

                    </tr>
                  ))
                )}
              </tbody>

            </table>
          </div>

        </div>

      </div>
    </div>
  );
}

export default AdminPayments;