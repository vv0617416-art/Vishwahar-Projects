import { useNavigate } from "react-router-dom";

function PaymentCancelled() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">

      <div className="bg-white rounded-2xl shadow-md p-10 max-w-md w-full text-center">

        <div className="text-6xl mb-5">
          ❌
        </div>

        <h1 className="text-3xl font-bold text-red-600">
          Payment Cancelled
        </h1>

        <p className="text-gray-600 mt-4">
          Your payment was cancelled.
        </p>

        <button
          onClick={() => navigate("/orders")}
          className="w-full mt-7 bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700"
        >
          Back to Orders
        </button>

      </div>

    </div>
  );
}

export default PaymentCancelled;