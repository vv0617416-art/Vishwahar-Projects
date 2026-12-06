import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import api from "../api/api";
import Loading from "../components/Loading";

function PackageDetails() {

    const { id } = useParams();

    const [tourPackage, setTourPackage] = useState(null);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPackage();
    }, []);

    const loadPackage = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await api.get(
                `/packages/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setTourPackage(response.data);

        } catch (error) {

            console.log(error);

            alert("Unable to load package");

        } finally {

            setLoading(false);

        }

    };

    if (loading) {
        return <Loading />;
    }

    return (

        <div className="max-w-7xl mx-auto py-10 px-6">

            <div className="bg-white rounded-xl shadow-lg overflow-hidden">

                <img
                    src={
                        tourPackage.image_url ||
                        "https://via.placeholder.com/1200x500?text=Travel+Package"
                    }
                    alt={tourPackage.title}
                    className="w-full h-96 object-cover"
                />

                <div className="p-8">

                    <h1 className="text-4xl font-bold mb-4">
                        {tourPackage.title}
                    </h1>

                    <p className="text-gray-700 text-lg mb-6">
                        {tourPackage.description}
                    </p>

                    <div className="grid md:grid-cols-2 gap-6">

                        <div className="bg-gray-100 p-5 rounded-lg">
                            <h3 className="font-semibold text-lg">
                                📍 Destination
                            </h3>

                            <p>{tourPackage.destination}</p>
                        </div>

                        <div className="bg-gray-100 p-5 rounded-lg">
                            <h3 className="font-semibold text-lg">
                                🕒 Duration
                            </h3>

                            <p>{tourPackage.duration}</p>
                        </div>

                        <div className="bg-gray-100 p-5 rounded-lg">
                            <h3 className="font-semibold text-lg">
                                👥 Max Capacity
                            </h3>

                            <p>{tourPackage.max_capacity}</p>
                        </div>

                        <div className="bg-gray-100 p-5 rounded-lg">
                            <h3 className="font-semibold text-lg">
                                ✅ Available Slots
                            </h3>

                            <p>{tourPackage.available_slots}</p>
                        </div>

                    </div>

                    <div className="mt-8 flex justify-between items-center">

                        <h2 className="text-4xl font-bold text-blue-600">
                            ₹ {tourPackage.package_price}
                        </h2>

                        <Link
                            to={`/booking/${tourPackage.id}`}
                            className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700"
                        >
                            Book Now
                        </Link>

                    </div>

                </div>

            </div>

        </div>

    );

}

export default PackageDetails;