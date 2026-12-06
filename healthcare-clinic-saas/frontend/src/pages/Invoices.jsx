import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [appointmentId, setAppointmentId] = useState("");

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await api.get("/invoices/all");
      setInvoices(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const generateInvoice = async (e) => {
    e.preventDefault();

    try {
      await api.post("/invoices/generate", {
        appointment_id: Number(appointmentId),
      });

      alert("Invoice Generated");

      setAppointmentId("");
      fetchInvoices();
    } catch (error) {
      alert(
        error.response?.data?.detail ||
          "Failed to generate invoice"
      );
    }
  };

  const payInvoice = async (id) => {
    try {
      await api.put(`/invoices/pay/${id}`);

      alert("Invoice Paid");

      fetchInvoices();
    } catch (error) {
      console.error(error);
      alert("Payment Failed");
    }
  };

  const stripeCheckout = async (invoiceId) => {
    try {
      const response = await api.post(
        "/payments/checkout",
        {
          invoice_id: invoiceId,
        }
      );

      window.location.href =
        response.data.checkout_url;
    } catch (error) {
      console.error(error);
      alert("Stripe Checkout Failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <Navbar />

      <h1 className="text-5xl font-bold text-blue-600 mb-8">
        Invoices
      </h1>

      <div className="bg-white shadow-lg rounded-xl p-6 mb-8 max-w-xl">
        <h2 className="text-2xl font-semibold mb-4">
          Generate Invoice
        </h2>

        <form
          onSubmit={generateInvoice}
          className="flex gap-3"
        >
          <input
            type="number"
            placeholder="Appointment ID"
            value={appointmentId}
            onChange={(e) =>
              setAppointmentId(e.target.value)
            }
            required
            className="flex-1 border rounded-lg p-3"
          />

          <button
            type="submit"
            className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
          >
            Generate
          </button>
        </form>
      </div>

      <div className="bg-white shadow-lg rounded-xl p-6">
        <h2 className="text-2xl font-semibold mb-4">
          Invoice List
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-blue-600 text-white">
                <th className="p-3">ID</th>
                <th className="p-3">Patient ID</th>
                <th className="p-3">Appointment ID</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {invoices.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="p-3">
                    {invoice.id}
                  </td>

                  <td className="p-3">
                    {invoice.patient_id}
                  </td>

                  <td className="p-3">
                    {invoice.appointment_id}
                  </td>

                  <td className="p-3 font-semibold text-green-600">
                    ₹{invoice.amount}
                  </td>

                  <td className="p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        invoice.payment_status ===
                        "paid"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {invoice.payment_status}
                    </span>
                  </td>

                  <td className="p-3 flex gap-2">
                    <button
                      onClick={() =>
                        payInvoice(invoice.id)
                      }
                      disabled={
                        invoice.payment_status ===
                        "paid"
                      }
                      className="bg-green-600 text-white px-3 py-1 rounded disabled:bg-gray-400"
                    >
                      {invoice.payment_status ===
                      "paid"
                        ? "Paid"
                        : "Pay"}
                    </button>

                    <button
                      onClick={() =>
                        stripeCheckout(invoice.id)
                      }
                      disabled={
                        invoice.payment_status ===
                        "paid"
                      }
                      className="bg-purple-600 text-white px-3 py-1 rounded disabled:bg-gray-400"
                    >
                      Stripe Checkout
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {invoices.length === 0 && (
            <p className="text-center text-gray-500 py-6">
              No Invoices Found
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Invoices;