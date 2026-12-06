import { useEffect, useState } from "react";

import api from "../api/api";

function AdminDashboard() {

    const [dashboard, setDashboard] = useState(null);
    const [revenue, setRevenue] = useState(null);
    const [bookingReport, setBookingReport] = useState(null);
    const [packageReport, setPackageReport] = useState([]);

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {

        try {

            const token = localStorage.getItem("token");

            const headers = {
                Authorization: `Bearer ${token}`
            };

            const dashboardRes = await api.get(
                "/dashboard/admin",
                { headers }
            );

            const revenueRes = await api.get(
                "/dashboard/revenue",
                { headers }
            );

            const bookingRes = await api.get(
                "/dashboard/bookings",
                { headers }
            );

            const packageRes = await api.get(
                "/dashboard/packages",
                { headers }
            );

            setDashboard(dashboardRes.data);
            setRevenue(revenueRes.data);
            setBookingReport(bookingRes.data);
            setPackageReport(packageRes.data);

        } catch (error) {

            console.log(error);

            if (error.response) {
                alert(error.response.data.detail);
            } else {
                alert("Unable to connect to server");
            }

        }

    };

    if (!dashboard) {

        return (
            <div className="flex justify-center items-center h-screen">
                <h2 className="text-2xl font-bold">
                    Loading Dashboard...
                </h2>
            </div>
        );

    }

    return (

        <div className="max-w-7xl mx-auto p-8">

            <h1 className="text-4xl font-bold mb-8 text-center">
                Admin Dashboard
            </h1>

            {/* Statistics */}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                <div className="bg-blue-500 text-white rounded-lg shadow-lg p-6">
                    <h2 className="text-xl font-semibold">Users</h2>
                    <p className="text-4xl mt-2">
                        {dashboard.total_users}
                    </p>
                </div>

                <div className="bg-green-500 text-white rounded-lg shadow-lg p-6">
                    <h2 className="text-xl font-semibold">Packages</h2>
                    <p className="text-4xl mt-2">
                        {dashboard.total_packages}
                    </p>
                </div>

                <div className="bg-orange-500 text-white rounded-lg shadow-lg p-6">
                    <h2 className="text-xl font-semibold">Bookings</h2>
                    <p className="text-4xl mt-2">
                        {dashboard.total_bookings}
                    </p>
                </div>

                <div className="bg-purple-500 text-white rounded-lg shadow-lg p-6">
                    <h2 className="text-xl font-semibold">Travelers</h2>
                    <p className="text-4xl mt-2">
                        {dashboard.total_travelers}
                    </p>
                </div>

                <div className="bg-pink-500 text-white rounded-lg shadow-lg p-6">
                    <h2 className="text-xl font-semibold">Payments</h2>
                    <p className="text-4xl mt-2">
                        {dashboard.total_payments}
                    </p>
                </div>

                <div className="bg-red-500 text-white rounded-lg shadow-lg p-6">
                    <h2 className="text-xl font-semibold">Refunds</h2>
                    <p className="text-4xl mt-2">
                        {dashboard.total_refunds}
                    </p>
                </div>

                <div className="bg-indigo-500 text-white rounded-lg shadow-lg p-6">
                    <h2 className="text-xl font-semibold">Tour Guides</h2>
                    <p className="text-4xl mt-2">
                        {dashboard.total_guides}
                    </p>
                </div>

            </div>

            {/* Revenue & Booking */}

            <div className="grid md:grid-cols-2 gap-6 mt-10">

                <div className="bg-green-700 text-white rounded-lg shadow-lg p-6">

                    <h2 className="text-2xl font-bold mb-4">
                        Revenue Summary
                    </h2>

                    <p className="text-4xl">
                        ₹ {revenue?.total_revenue ?? 0}
                    </p>

                </div>

                <div className="bg-orange-600 text-white rounded-lg shadow-lg p-6">

                    <h2 className="text-2xl font-bold mb-4">
                        Booking Report
                    </h2>

                    <p>
                        Total Bookings :
                        {" "}
                        {bookingReport?.total_bookings ?? 0}
                    </p>

                    <p>
                        Confirmed :
                        {" "}
                        {bookingReport?.confirmed_bookings ?? 0}
                    </p>

                    <p>
                        Cancelled :
                        {" "}
                        {bookingReport?.cancelled_bookings ?? 0}
                    </p>

                </div>

            </div>

            {/* Package Report */}

            <div className="mt-10">

                <h2 className="text-3xl font-bold mb-6">
                    Package Report
                </h2>

                <div className="overflow-x-auto">

                    <table className="w-full border shadow-lg">

                        <thead className="bg-blue-600 text-white">

                            <tr>

                                <th className="p-3 border">
                                    Package
                                </th>

                                <th className="p-3 border">
                                    Destination
                                </th>

                                <th className="p-3 border">
                                    Available Slots
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {packageReport.map((pkg) => (

                                <tr
                                    key={pkg.id}
                                    className="border hover:bg-gray-100"
                                >

                                    <td className="p-3 border">
                                        {pkg.title}
                                    </td>

                                    <td className="p-3 border">
                                        {pkg.destination}
                                    </td>

                                    <td className="p-3 border">
                                        {pkg.available_slots}
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>

    );

}

export default AdminDashboard;