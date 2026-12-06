import { useNavigate } from "react-router-dom";

function PaymentCancel() {

    const navigate = useNavigate();

    return (

        <div className="flex justify-center items-center min-h-screen">

            <div className="bg-white shadow-lg rounded-lg p-10">

                <h1 className="text-3xl font-bold text-red-600 mb-4">
                    Payment Cancelled
                </h1>

                <button
                    onClick={() => navigate("/my-bookings")}
                    className="bg-blue-600 text-white px-5 py-2 rounded"
                >
                    Back to My Bookings
                </button>

            </div>

        </div>

    );

}

export default PaymentCancel;