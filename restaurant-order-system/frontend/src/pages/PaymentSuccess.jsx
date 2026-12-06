import { useNavigate } from "react-router-dom";

function PaymentSuccess() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">

      <div className="bg-white rounded-2xl shadow-md p-10 max-w-md w-full text-center">

        <div className="text-6xl mb-5">
          ✅
        </div>

        <h1 className="text-3xl font-bold text-green-600">
          Payment Successful
        </h1>

        <p className="text-gray-600 mt-4">
          Your payment was submitted successfully.
        </p>

        <p className="text-sm text-gray-500 mt-2">
          Your payment status will be updated after Stripe webhook confirmation.
        </p>

        <button
          onClick={() => navigate("/orders")}
          className="w-full mt-7 bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700"
        >
          View My Orders
        </button>

      </div>

    </div>
  );
}

export default PaymentSuccess;