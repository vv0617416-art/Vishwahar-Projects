import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import api from "../api/api";

function PaymentSuccess() {

    const navigate = useNavigate();

    const [searchParams] = useSearchParams();

    useEffect(() => {

        const updatePayment = async () => {

            try {

                const sessionId = searchParams.get("session_id");

                if (!sessionId) {

                    alert("Payment Session Not Found");

                    navigate("/my-bookings");

                    return;

                }

                const token = localStorage.getItem("token");

                const response = await api.put(
                    `/payments/success/${sessionId}`,
                    {},
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                console.log("Payment Updated:", response.data);

                alert("Payment Successful");

                navigate("/my-bookings");

            } catch (error) {

                console.log(error);

                if (error.response) {

                    console.log(error.response.data);

                    alert(error.response.data.detail);

                } else {

                    alert("Unable to update payment");

                }

                navigate("/my-bookings");

            }

        };

        updatePayment();

    }, [navigate, searchParams]);

    return (

        <div className="flex justify-center items-center min-h-screen bg-gray-100">

            <div className="bg-white shadow-lg rounded-lg p-10 text-center">

                <h1 className="text-3xl font-bold text-green-600 mb-4">
                    Payment Successful
                </h1>

                <p className="text-gray-600">
                    Updating your payment status...
                </p>

            </div>

        </div>

    );

}

export default PaymentSuccess;