import { useNavigate } from "react-router-dom";


const PaymentSuccess = () => {
  const navigate = useNavigate();


  return (
    <div className="min-h-screen bg-gray-100">

      {/* Page Header */}

      <div className="bg-white border-b border-gray-200">

        <div className="w-full px-8 py-7">

          <h1 className="text-3xl font-bold text-gray-900">
            Payment Successful
          </h1>

          <p className="text-gray-500 mt-1">
            Your workshop registration has been confirmed.
          </p>

        </div>

      </div>


      <main className="w-full px-8 py-10">

        <div className="max-w-2xl mx-auto">

          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-8 text-center">

            {/* Success */}

            <div className="w-16 h-16 mx-auto rounded-full bg-green-100 text-green-600 flex items-center justify-center text-3xl font-bold">
              ✓
            </div>


            <h2 className="text-2xl font-semibold text-gray-900 mt-6">
              Payment Completed
            </h2>


            <p className="text-sm text-gray-500 mt-3 leading-6">
              Your payment was successfully completed.
              Your registration is now confirmed.
            </p>


            <div className="bg-gray-50 border border-gray-200 rounded-md p-4 mt-6 text-left">

              <p className="text-sm font-medium text-gray-800">
                Registration Confirmed
              </p>

              <p className="text-xs text-gray-500 mt-1">
                You can view your registration details
                from the My Registrations page.
              </p>

            </div>


            {/* Actions */}

            <div className="flex flex-col sm:flex-row justify-center gap-3 mt-7">

              <button
                onClick={() =>
                  navigate("/registrations")
                }
                className="h-11 px-6 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
              >
                My Registrations
              </button>


              <button
                onClick={() =>
                  navigate("/workshops")
                }
                className="h-11 px-6 rounded-md bg-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-300 transition"
              >
                Browse Workshops
              </button>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
};


export default PaymentSuccess;