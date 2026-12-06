import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../api/api";
import Loading from "../components/Loading";

function CustomerDashboard() {

    const [bookings, setBookings] = useState([]);
    const [payments, setPayments] = useState([]);
    const [travelers, setTravelers] = useState([]);
    const [refunds, setRefunds] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {

        try {

            const token = localStorage.getItem("token");

            const headers = {
                Authorization: `Bearer ${token}`
            };

            const bookingRes = await api.get(
                "/bookings/my-bookings",
                { headers }
            );

            setBookings(bookingRes.data);

            setPayments([]);
            setTravelers([]);
            setRefunds([]);

        } catch (error) {

            console.log(error);

            alert("Unable to load dashboard");

        } finally {

            setLoading(false);

        }

    };

    if (loading) {
        return <Loading />;
    }

    return (

        <div className="max-w-7xl mx-auto p-8">

            <h1 className="text-4xl font-bold text-center mb-10">
                Customer Dashboard
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                <div className="bg-blue-600 text-white rounded-lg p-6 shadow-lg">
                    <h2 className="text-xl font-semibold">
                        My Bookings
                    </h2>

                    <p className="text-4xl mt-3">
                        {bookings.length}
                    </p>
                </div>

                <div className="bg-green-600 text-white rounded-lg p-6 shadow-lg">
                    <h2 className="text-xl font-semibold">
                        Payments
                    </h2>

                    <p className="text-4xl mt-3">
                        {payments.length}
                    </p>
                </div>

                <div className="bg-orange-500 text-white rounded-lg p-6 shadow-lg">
                    <h2 className="text-xl font-semibold">
                        Travelers
                    </h2>

                    <p className="text-4xl mt-3">
                        {travelers.length}
                    </p>
                </div>

                <div className="bg-red-500 text-white rounded-lg p-6 shadow-lg">
                    <h2 className="text-xl font-semibold">
                        Refunds
                    </h2>

                    <p className="text-4xl mt-3">
                        {refunds.length}
                    </p>
                </div>

            </div>

            <div className="mt-10 bg-white rounded-lg shadow-lg p-6">

                <h2 className="text-2xl font-bold mb-6">
                    Quick Actions
                </h2>

                <div className="flex flex-wrap gap-4">

                    <Link
                        to="/packages"
                        className="bg-blue-600 text-white px-5 py-3 rounded hover:bg-blue-700"
                    >
                        View Packages
                    </Link>

                    <Link
                        to="/my-bookings"
                        className="bg-green-600 text-white px-5 py-3 rounded hover:bg-green-700"
                    >
                        My Bookings
                    </Link>

                    <Link
                        to="/packages"
                        className="bg-purple-600 text-white px-5 py-3 rounded hover:bg-purple-700"
                    >
                        Book New Tour
                    </Link>

                </div>

            </div>

        </div>

    );

}

export default CustomerDashboard;