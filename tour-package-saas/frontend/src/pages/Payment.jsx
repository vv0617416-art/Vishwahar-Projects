import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../api/api";

function Payment() {

    const { bookingId } = useParams();

    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const makePayment = async () => {

        try {

            setLoading(true);

            console.log("Booking ID:", bookingId);

            console.log("Request Body:", {
                booking_id: Number(bookingId)
            });

            const token = localStorage.getItem("token");

            console.log("Token:", token);

            const response = await api.post(
                "/payments/create",
                {
                    booking_id: Number(bookingId)
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            console.log("API Response:", response.data);

            if (response.data.checkout_url) {

                window.location.href = response.data.checkout_url;

            } else {

                alert("Checkout URL not received.");

            }

        } catch (error) {

            console.log("Full Error:", error);

            if (error.response) {

                console.log("Status:", error.response.status);

                console.log("Response:", error.response.data);

                alert(JSON.stringify(error.response.data));

            } else {

                alert("Server Error");

            }

        } finally {

            setLoading(false);

        }

    };

    return (

        <div className="flex justify-center items-center min-h-screen bg-gray-100">

            <div className="bg-white shadow-lg rounded-lg p-8 w-96">

                <h2 className="text-2xl font-bold text-center mb-6">
                    Stripe Payment
                </h2>

                <p className="mb-6">
                    <strong>Booking ID :</strong> {bookingId}
                </p>

                <button
                    onClick={makePayment}
                    disabled={loading}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded"
                >
                    {loading ? "Redirecting..." : "Pay with Stripe"}
                </button>

                <button
                    onClick={() => navigate("/my-bookings")}
                    className="w-full mt-4 bg-gray-600 hover:bg-gray-700 text-white py-3 rounded"
                >
                    Back to My Bookings
                </button>

            </div>

        </div>

    );

}

export default Payment;