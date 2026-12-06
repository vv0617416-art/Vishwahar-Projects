import { useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";

function MakePayment() {
  const [courseId, setCourseId] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    if (!courseId || !amount) {
      toast.error("Please enter Course ID and Amount");
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/payments/create-intent", {
        course_id: Number(courseId),
        amount: Number(amount),
      });

      toast.success("Payment Intent Created");

      console.log(res.data);

      // Next Step:
      // Use client_secret from res.data for Stripe confirmation
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Payment Failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white rounded-xl shadow-md p-6">
      <h1 className="text-3xl font-bold mb-6">
        Make Payment
      </h1>

      <input
        type="number"
        placeholder="Course ID"
        value={courseId}
        onChange={(e) => setCourseId(e.target.value)}
        className="w-full border rounded-lg p-3 mb-4"
      />

      <input
        type="number"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="w-full border rounded-lg p-3 mb-6"
      />

      <button
        onClick={handlePayment}
        disabled={loading}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg"
      >
        {loading ? "Processing..." : "Pay Now"}
      </button>
    </div>
  );
}

export default MakePayment;