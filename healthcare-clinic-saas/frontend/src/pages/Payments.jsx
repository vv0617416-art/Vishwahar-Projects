import { useEffect, useState } from "react";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";

function Payments() {
  const [payments, setPayments] = useState([]);

  const [form, setForm] = useState({
    invoice_id: "",
    payment_type: "invoice"
  });

  const [checkoutInvoiceId, setCheckoutInvoiceId] =
    useState("");

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const response = await api.get(
        "/payments/all"
      );

      setPayments(response.data);

    } catch (error) {
      console.error(error);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const payInvoice = async (e) => {
    e.preventDefault();

    try {
      await api.post("/payments/pay", {
        invoice_id: Number(
          form.invoice_id
        ),
        payment_type:
          form.payment_type
      });

      alert("Payment Success");

      setForm({
        invoice_id: "",
        payment_type: "invoice"
      });

      fetchPayments();

    } catch (error) {
      alert(
        error.response?.data?.detail ||
        "Payment Failed"
      );
    }
  };

  const checkout = async () => {
    if (!checkoutInvoiceId) return;

    try {
      const response =
        await api.post(
          "/payments/checkout",
          {
            invoice_id: Number(
              checkoutInvoiceId
            )
          }
        );

      window.location.href =
        response.data;

    } catch (error) {
      alert(
        "Checkout Failed"
      );
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 p-8">
        <h1 className="text-5xl font-bold text-blue-600 mb-8">
          Payments
        </h1>

        <div className="bg-white shadow rounded-xl p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">
            Pay Invoice
          </h2>

          <form
            onSubmit={payInvoice}
            className="grid md:grid-cols-2 gap-4"
          >
            <input
              type="number"
              name="invoice_id"
              placeholder="Invoice ID"
              value={
                form.invoice_id
              }
              onChange={
                handleChange
              }
              className="border p-3 rounded"
              required
            />

            <input
              type="text"
              name="payment_type"
              placeholder="Payment Type"
              value={
                form.payment_type
              }
              onChange={
                handleChange
              }
              className="border p-3 rounded"
              required
            />

            <button
              type="submit"
              className="bg-green-600 text-white p-3 rounded"
            >
              Pay Invoice
            </button>
          </form>
        </div>

        <div className="bg-white shadow rounded-xl p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">
            Stripe Checkout
          </h2>

          <div className="flex gap-4">
            <input
              type="number"
              placeholder="Invoice ID"
              value={
                checkoutInvoiceId
              }
              onChange={(e) =>
                setCheckoutInvoiceId(
                  e.target.value
                )
              }
              className="border p-3 rounded"
            />

            <button
              onClick={checkout}
              className="bg-blue-600 text-white px-6 rounded"
            >
              Checkout
            </button>
          </div>
        </div>

        <div className="bg-white shadow rounded-xl p-6">
          <h2 className="text-2xl font-bold mb-4">
            Payment History
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-200">
                <tr>
                  <th className="p-3">
                    ID
                  </th>

                  <th className="p-3">
                    Invoice
                  </th>

                  <th className="p-3">
                    Amount
                  </th>

                  <th className="p-3">
                    Type
                  </th>

                  <th className="p-3">
                    Status
                  </th>

                  <th className="p-3">
                    Reference
                  </th>
                </tr>
              </thead>

              <tbody>
                {payments.map(
                  (payment) => (
                    <tr
                      key={
                        payment.id
                      }
                      className="border-t"
                    >
                      <td className="p-3">
                        {
                          payment.id
                        }
                      </td>

                      <td className="p-3">
                        {
                          payment.invoice_id
                        }
                      </td>

                      <td className="p-3 text-green-600 font-semibold">
                        ₹
                        {
                          payment.amount
                        }
                      </td>

                      <td className="p-3">
                        {
                          payment.payment_type
                        }
                      </td>

                      <td className="p-3">
                        {
                          payment.status
                        }
                      </td>

                      <td className="p-3">
                        {
                          payment.reference_id
                        }
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Payments;