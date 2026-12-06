import { useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import { refundPayment } from "../../services/paymentService";

const RefundPayment = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    payment_id: "",
    reason: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await refundPayment({
        payment_id: Number(formData.payment_id),
        reason: formData.reason,
      });

      alert("Refund Processed Successfully");

      navigate("/payments");

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Refund Failed."
      );
    }
  };

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Refund Payment
      </h1>

      <div className="bg-white rounded-lg shadow p-6 max-w-xl">

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>

            <label className="block mb-2 font-semibold">
              Payment ID
            </label>

            <input
              type="number"
              name="payment_id"
              value={formData.payment_id}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              placeholder="Enter Payment ID"
              required
            />

          </div>

          <div>

            <label className="block mb-2 font-semibold">
              Refund Reason
            </label>

            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              rows="4"
              className="w-full border rounded-lg p-3"
              placeholder="Enter refund reason"
              required
            />

          </div>

          <button
            type="submit"
            className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700"
          >
            Refund Payment
          </button>

        </form>

      </div>

    </MainLayout>
  );
};

export default RefundPayment;