import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import api from "../api/api";

function TravelerList() {

    const { bookingId } = useParams();

    const [travelers, setTravelers] = useState([]);

    useEffect(() => {
        loadTravelers();
    }, []);

    const loadTravelers = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await api.get(
                `/travelers/${bookingId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setTravelers(response.data);

        } catch (error) {

            console.log(error);

            alert("Unable to load travelers");

        }

    };

    return (

        <div className="max-w-5xl mx-auto mt-10 p-6">

            <h1 className="text-3xl font-bold mb-8">
                Travelers
            </h1>

            {
                travelers.length === 0 ? (

                    <div className="text-center text-gray-500 text-xl">
                        No Travelers Found
                    </div>

                ) : (

                    travelers.map((traveler) => (

                        <div
                            key={traveler.id}
                            className="bg-white shadow-lg rounded-lg p-6 mb-6"
                        >

                            <h2 className="text-2xl font-bold mb-3">
                                {traveler.full_name}
                            </h2>

                            <p className="mb-2">
                                <strong>Age :</strong> {traveler.age}
                            </p>

                            <p className="mb-2">
                                <strong>Passport :</strong> {traveler.passport_number}
                            </p>

                            <p className="mb-4">
                                <strong>Document :</strong>{" "}

                                {
                                    traveler.document_url ? (

                                        <span className="text-green-600 font-semibold">
                                            Uploaded
                                        </span>

                                    ) : (

                                        <span className="text-red-600 font-semibold">
                                            Not Uploaded
                                        </span>

                                    )
                                }

                            </p>

                            <div className="flex gap-3 flex-wrap">

                                <Link
                                    to={`/upload-document?travelerId=${traveler.id}`}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                                >
                                    Upload Document
                                </Link>

                                {
                                    traveler.document_url && (

                                        <a
                                            href={traveler.document_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
                                        >
                                            View Document
                                        </a>

                                    )
                                }

                            </div>

                        </div>

                    ))
                )
            }

        </div>

    );

}

export default TravelerList;