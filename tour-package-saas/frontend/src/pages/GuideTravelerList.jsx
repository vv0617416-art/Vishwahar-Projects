import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import api from "../api/api";
import Loading from "../components/Loading";

function GuideTravelerList() {

    const { packageId } = useParams();

    const [travelers, setTravelers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTravelers();
    }, []);

    const loadTravelers = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await api.get(
                `/guides/travelers/${packageId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setTravelers(response.data);

        } catch (error) {

            console.log(error);

            if (error.response) {
                alert(error.response.data.detail);
            } else {
                alert("Unable to load travelers");
            }

        } finally {

            setLoading(false);

        }

    };

    if (loading) {
        return <Loading />;
    }

    return (

        <div className="max-w-6xl mx-auto p-8">

            <h1 className="text-4xl font-bold text-center mb-8">
                Trip Travelers
            </h1>

            {

                travelers.length === 0 ? (

                    <div className="text-center text-gray-500 text-xl">
                        No Travelers Found
                    </div>

                ) : (

                    <div className="grid gap-6">

                        {

                            travelers.map((traveler) => (

                                <div
                                    key={traveler.id}
                                    className="bg-white shadow-lg rounded-lg p-6"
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

                                    {

                                        traveler.document_url && (

                                            <a
                                                href={traveler.document_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                                            >
                                                View Document
                                            </a>

                                        )

                                    }

                                </div>

                            ))

                        }

                    </div>

                )

            }

        </div>

    );

}

export default GuideTravelerList;