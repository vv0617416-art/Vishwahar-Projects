import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../api/api";
import Loading from "../components/Loading";

function GuideDashboard() {

    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTrips();
    }, []);

    const loadTrips = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await api.get(
                "/guides/my-trips",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setTrips(response.data);

        } catch (error) {

            console.log(error);

            alert("Unable to load trips");

        } finally {

            setLoading(false);

        }

    };

    const updateStatus = async (assignmentId) => {

        try {

            const token = localStorage.getItem("token");

            await api.put(
                `/guides/status/${assignmentId}`,
                {
                    assignment_status: "completed"
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Trip completed successfully");

            loadTrips();

        } catch (error) {

            console.log(error);

            if (error.response) {
                alert(error.response.data.detail);
            } else {
                alert("Unable to update trip status");
            }

        }

    };

    if (loading) {
        return <Loading />;
    }

    return (

        <div className="max-w-7xl mx-auto p-8">

            <h1 className="text-4xl font-bold text-center mb-10">
                Guide Dashboard
            </h1>

            {

                trips.length === 0 ? (

                    <div className="text-center text-gray-500 text-xl">
                        No Trips Assigned
                    </div>

                ) : (

                    <div className="grid gap-6">

                        {

                            trips.map((trip) => (

                                <div
                                    key={trip.id}
                                    className="bg-white shadow-lg rounded-lg p-6"
                                >

                                    <h2 className="text-2xl font-bold mb-4">
                                        Package #{trip.package_id}
                                    </h2>

                                    <div className="mb-4">

                                        <strong>Status :</strong>

                                        <span
                                            className={`ml-2 px-3 py-1 rounded-full text-white ${
                                                trip.assignment_status === "completed"
                                                    ? "bg-green-600"
                                                    : "bg-orange-500"
                                            }`}
                                        >
                                            {trip.assignment_status}
                                        </span>

                                    </div>

                                    <p className="mb-4">
                                        <strong>Assigned At :</strong>{" "}
                                        {trip.assigned_at}
                                    </p>

                                    <div className="flex flex-wrap gap-3">

                                        <Link
                                            to={`/guide/travelers/${trip.package_id}`}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                                        >
                                            View Travelers
                                        </Link>

                                        {
                                            trip.assignment_status === "completed" ? (

                                                <button
                                                    disabled
                                                    className="bg-gray-500 text-white px-4 py-2 rounded cursor-not-allowed"
                                                >
                                                    ✓ Trip Completed
                                                </button>

                                            ) : (

                                                <button
                                                    onClick={() => updateStatus(trip.id)}
                                                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
                                                >
                                                    Complete Trip
                                                </button>

                                            )
                                        }

                                    </div>

                                </div>

                            ))

                        }

                    </div>

                )

            }

        </div>

    );

}

export default GuideDashboard;
