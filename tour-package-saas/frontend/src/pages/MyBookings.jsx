import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../api/api";
import Loading from "../components/Loading";

function MyBookings() {

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadBookings();
    }, []);

    const loadBookings = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await api.get(
                "/bookings/my-bookings",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setBookings(response.data);

        } catch (error) {

            console.log(error);

            alert("Unable to load bookings");

        } finally {

            setLoading(false);

        }

    };

    const downloadBookingPdf = (bookingId) => {

        window.open(
            `http://127.0.0.1:8000/pdf/booking/${bookingId}`,
            "_blank"
        );

    };

    const downloadItinerary = (bookingId) => {

        window.open(
            `http://127.0.0.1:8000/pdf/itinerary/${bookingId}`,
            "_blank"
        );

    };

    if (loading) {
        return <Loading />;
    }

    return (

        <div className="max-w-6xl mx-auto py-10 px-6">

            <h1 className="text-4xl font-bold text-center mb-10">
                My Bookings
            </h1>

            {bookings.length === 0 ? (

                <div className="text-center text-gray-500 text-xl">
                    No bookings found.
                </div>

            ) : (

                <div className="grid gap-6">

                    {bookings.map((booking) => (

                        <div
                            key={booking.id}
                            className="bg-white rounded-xl shadow-lg p-6"
                        >

                            <div className="flex justify-between items-center">

                                <h2 className="text-2xl font-bold">
                                    Booking #{booking.id}
                                </h2>

                                <span className="bg-blue-600 text-white px-4 py-1 rounded">
                                    {booking.booking_status}
                                </span>

                            </div>

                            <div className="grid md:grid-cols-2 gap-4 mt-6">

                                <p>
                                    <strong>Package ID:</strong> {booking.package_id}
                                </p>

                                <p>
                                    <strong>Travelers:</strong> {booking.travelers_count}
                                </p>

                                <p>
                                    <strong>Total Amount:</strong> ₹ {booking.total_amount}
                                </p>

                                <p>
                                    <strong>Payment:</strong>

                                    <span
                                        className={`ml-2 px-3 py-1 rounded text-white ${
                                            booking.payment_status === "completed"
                                                ? "bg-green-600"
                                                : "bg-red-500"
                                        }`}
                                    >
                                        {booking.payment_status}
                                    </span>

                                </p>

                            </div>

                            <div className="flex flex-wrap gap-4 mt-6">

                                <Link
                                    to={`/traveler/${booking.id}`}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded"
                                >
                                    Add Traveler
                                </Link>

                                <Link
                                    to={`/travelers/${booking.id}`}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded"
                                >
                                    Travelers
                                </Link>

                                {booking.payment_status !== "completed" && (

                                    <Link
                                        to={`/payment/${booking.id}`}
                                        className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded"
                                    >
                                        Make Payment
                                    </Link>

                                )}

                                <button
                                    onClick={() => downloadBookingPdf(booking.id)}
                                    className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded"
                                >
                                    Booking PDF
                                </button>

                                <button
                                    onClick={() => downloadItinerary(booking.id)}
                                    className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded"
                                >
                                    Travel Itinerary
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );

}

export default MyBookings;
