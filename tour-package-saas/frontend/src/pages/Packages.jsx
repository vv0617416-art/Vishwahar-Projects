import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../api/api";
import Loading from "../components/Loading";

function Packages() {

    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPackages();
    }, []);

    const loadPackages = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await api.get(
                "/packages",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setPackages(response.data);

        } catch (error) {

            console.log(error);

            alert("Unable to load packages");

        } finally {

            setLoading(false);

        }

    };

    if (loading) {
        return <Loading />;
    }

    return (

        <div className="max-w-7xl mx-auto py-10 px-6">

            <h1 className="text-4xl font-bold text-center mb-10">
                Tour Packages
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

                {packages.map((pkg) => (

                    <div
                        key={pkg.id}
                        className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition"
                    >

                        <img
                            src={
                                pkg.image_url ||
                                "https://via.placeholder.com/400x250?text=Travel+Package"
                            }
                            alt={pkg.title}
                            className="w-full h-56 object-cover"
                        />

                        <div className="p-6">

                            <h2 className="text-2xl font-bold mb-2">
                                {pkg.title}
                            </h2>

                            <p className="text-gray-600 mb-2">
                                📍 {pkg.destination}
                            </p>

                            <p className="text-gray-600 mb-2">
                                🕒 {pkg.duration}
                            </p>

                            <p className="text-gray-600 mb-4">
                                👥 Available Slots : {pkg.available_slots}
                            </p>

                            <h3 className="text-2xl font-bold text-blue-600 mb-6">
                                ₹ {pkg.package_price}
                            </h3>

                            <Link
                                to={`/packages/${pkg.id}`}
                                className="block text-center bg-blue-600 text-white py-3 rounded hover:bg-blue-700"
                            >
                                View Details
                            </Link>

                        </div>

                    </div>

                ))}

            </div>

        </div>

    );

}

export default Packages;