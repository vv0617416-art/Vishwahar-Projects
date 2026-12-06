import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../api/api";

function Booking() {

    const { id } = useParams();

    const navigate = useNavigate();

    const [travelersCount, setTravelersCount] = useState(1);

    const bookPackage = async (e) => {

        e.preventDefault();

        try {

            const token = localStorage.getItem("token");

            await api.post(
                "/bookings/",
                {
                    package_id: Number(id),
                    travelers_count: Number(travelersCount)
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Booking Created Successfully");

            navigate("/my-bookings");

        } catch (error) {

            console.log(error);

            if (error.response) {

                alert(error.response.data.detail);

            } else {

                alert("Server Error");

            }

        }

    };

    return (

        <div className="flex justify-center mt-10">

            <form
                onSubmit={bookPackage}
                className="bg-white shadow-lg rounded-lg p-8 w-96"
            >

                <h2 className="text-2xl font-bold mb-6">
                    Book Package
                </h2>

                <label className="block mb-2">
                    Package ID
                </label>

                <input
                    value={id}
                    disabled
                    className="w-full border p-2 rounded mb-4 bg-gray-100"
                />

                <label className="block mb-2">
                    Number of Travelers
                </label>

                <input
                    type="number"
                    min="1"
                    value={travelersCount}
                    onChange={(e) => setTravelersCount(e.target.value)}
                    className="w-full border p-2 rounded mb-6"
                    required
                />

                <button
                    className="w-full bg-blue-600 text-white p-3 rounded"
                >
                    Confirm Booking
                </button>

            </form>

        </div>

    );

}

export default Booking;