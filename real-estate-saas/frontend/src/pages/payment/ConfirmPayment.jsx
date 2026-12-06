import { useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import { confirmPayment } from "../../services/paymentService";

const ConfirmPayment = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const paymentIntentId = localStorage.getItem("payment_intent_id");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!paymentIntentId) {
      alert("Payment Intent not found.");
      navigate("/payments/create");
      return;
    }

    setLoading(true);

    try {
      await confirmPayment({
        payment_intent_id: paymentIntentId,
      });

      localStorage.removeItem("payment_intent_id");
      localStorage.removeItem("client_secret");

      alert("Payment Confirmed Successfully");

      navigate("/payments/success");

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Payment confirmation failed."
      );

    } finally {

      setLoading(false);

    }
  };

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Confirm Payment
      </h1>

      <div className="bg-white rounded-lg shadow p-6 max-w-xl">

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>

            <label className="block mb-2 font-semibold">
              Payment Intent ID
            </label>

            <input
              type="text"
              value={paymentIntentId || ""}
              readOnly
              className="w-full border rounded-lg p-3 bg-gray-100"
            />

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400"
          >
            {loading ? "Confirming..." : "Confirm Payment"}
          </button>

        </form>

      </div>

    </MainLayout>
  );
};

export default ConfirmPayment;