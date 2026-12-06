import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import {
  getMyPayments,
  getOwnerPayments,
} from "../../services/paymentService";

const PaymentList = () => {
  const navigate = useNavigate();

  const role = localStorage.getItem("role");

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    try {
      let response;

      if (role === "tenant") {
        response = await getMyPayments();

      } else if (role === "owner") {
        response = await getOwnerPayments();

      } else {
        response = { data: [] };
      }

      setPayments(response.data);

    } catch (error) {
      console.error("Failed to load payments", error);
      setPayments([]);

    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>

      <div className="flex justify-between items-center mb-6">

        <h1 className="text-3xl font-bold">
          {role === "tenant" ? "My Payments" : "Property Payments"}
        </h1>

        <div className="flex gap-3">

          {role === "tenant" && (
            <>
              <button
                onClick={() => navigate("/payments/create")}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                + Create Payment
              </button>

              <button
                onClick={() => navigate("/payments/confirm")}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Confirm Payment
              </button>
            </>
          )}

          {role === "owner" && (
            <button
              onClick={() => navigate("/payments/refund")}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
            >
              Refund
            </button>
          )}

        </div>

      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-4">Payment ID</th>
              <th className="text-left p-4">Lease ID</th>
              <th className="text-left p-4">Amount</th>
              <th className="text-left p-4">Payment Type</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Payment Date</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td colSpan="6" className="text-center p-6">
                  Loading...
                </td>
              </tr>

            ) : payments.length === 0 ? (

              <tr>
                <td colSpan="6" className="text-center p-6">
                  No Payments Found
                </td>
              </tr>

            ) : (

              payments.map((payment) => (

                <tr
                  key={payment.id}
                  className="border-t"
                >
                  <td className="p-4">{payment.id}</td>

                  <td className="p-4">{payment.lease_id}</td>

                  <td className="p-4">
                    ₹ {payment.amount}
                  </td>

                  <td className="p-4 capitalize">
                    {payment.payment_type}
                  </td>

                  <td className="p-4 capitalize">
                    {payment.payment_status}
                  </td>

                  <td className="p-4">
                    {payment.payment_date
                      ? new Date(payment.payment_date).toLocaleString()
                      : "-"}
                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

    </MainLayout>
  );
};

export default PaymentList;