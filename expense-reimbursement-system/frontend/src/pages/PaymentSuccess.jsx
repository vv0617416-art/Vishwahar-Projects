import { Link } from "react-router-dom";

function PaymentSuccess() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 text-center">

        <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center">
          <span className="text-3xl text-green-600">
            ✓
          </span>
        </div>

        <h1 className="text-3xl font-bold text-gray-800 mt-6">
          Payment Successful
        </h1>

        <p className="text-gray-500 mt-3">
          Your reimbursement payment has been completed successfully.
        </p>

        <Link
          to="/expenses"
          className="inline-block mt-8 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700"
        >
          View Expenses
        </Link>

      </div>
    </div>
  );
}

export default PaymentSuccess;