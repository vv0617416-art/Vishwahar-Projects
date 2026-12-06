import { useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import { createPayment } from "../../services/paymentService";

const CreatePayment = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    lease_id: "",
    amount: "",
    payment_type: "rent",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await createPayment({
        lease_id: Number(formData.lease_id),
        amount: Number(formData.amount),
        payment_type: formData.payment_type,
      });

      console.log(response.data);

      localStorage.setItem(
        "payment_intent_id",
        response.data.payment_intent_id
      );

      localStorage.setItem(
        "client_secret",
        response.data.client_secret
      );

      alert("Payment Intent Created Successfully");

      navigate("/payments/confirm");

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Payment creation failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Create Payment
      </h1>

      <div className="bg-white rounded-lg shadow p-6 max-w-xl">

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>

            <label className="block mb-2 font-semibold">
              Lease ID
            </label>

            <input
              type="number"
              name="lease_id"
              value={formData.lease_id}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              placeholder="Enter Lease ID"
              required
            />

          </div>

          <div>

            <label className="block mb-2 font-semibold">
              Amount
            </label>

            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
              placeholder="Enter Amount"
              required
            />

          </div>

          <div>

            <label className="block mb-2 font-semibold">
              Payment Type
            </label>

            <select
              name="payment_type"
              value={formData.payment_type}
              onChange={handleChange}
              className="w-full border rounded-lg p-3"
            >
              <option value="rent">Rent</option>
              <option value="security_deposit">
                Security Deposit
              </option>
              <option value="maintenance">
                Maintenance
              </option>
            </select>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? "Creating..." : "Create Payment"}
          </button>

        </form>

      </div>

    </MainLayout>
  );
};

export default CreatePayment;