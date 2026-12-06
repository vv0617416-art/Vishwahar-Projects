import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../api/api";

function Traveler() {

    const { bookingId } = useParams();

    const navigate = useNavigate();

    const [fullName, setFullName] = useState("");
    const [age, setAge] = useState("");
    const [passportNumber, setPassportNumber] = useState("");
    const [loading, setLoading] = useState(false);

    const addTraveler = async (e) => {

        e.preventDefault();

        try {

            setLoading(true);

            const token = localStorage.getItem("token");

            await api.post(
                `/travelers/${bookingId}`,
                {
                    full_name: fullName,
                    age: Number(age),
                    passport_number: passportNumber
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Traveler Added Successfully");

            // Form reset
            setFullName("");
            setAge("");
            setPassportNumber("");

            // Go directly to traveler list
            navigate(`/travelers/${bookingId}`);

        } catch (error) {

            console.log(error);

            if (error.response) {
                alert(error.response.data.detail);
            } else {
                alert("Server Error");
            }

        } finally {

            setLoading(false);

        }

    };

    return (

        <div className="flex justify-center items-center min-h-screen bg-gray-100">

            <form
                onSubmit={addTraveler}
                className="bg-white shadow-lg rounded-lg p-8 w-96"
            >

                <h2 className="text-2xl font-bold mb-6 text-center">
                    Add Traveler
                </h2>

                <input
                    type="text"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full border rounded p-2 mb-4"
                    required
                />

                <input
                    type="number"
                    placeholder="Age"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full border rounded p-2 mb-4"
                    required
                />

                <input
                    type="text"
                    placeholder="Passport Number"
                    value={passportNumber}
                    onChange={(e) => setPassportNumber(e.target.value)}
                    className="w-full border rounded p-2 mb-6"
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded disabled:bg-gray-400"
                >
                    {loading ? "Adding..." : "Add Traveler"}
                </button>

            </form>

        </div>

    );

}

export default Traveler;