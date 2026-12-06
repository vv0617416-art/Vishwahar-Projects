import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import api from "../api/api";

function UploadTravelerDocument() {

    const navigate = useNavigate();

    const [searchParams] = useSearchParams();

    const travelerId = searchParams.get("travelerId");

    const [file, setFile] = useState(null);

    const [loading, setLoading] = useState(false);

    const uploadDocument = async (e) => {

        e.preventDefault();

        if (!file) {
            alert("Please select a file");
            return;
        }

        if (!travelerId) {
            alert("Traveler ID not found");
            return;
        }

        try {

            setLoading(true);

            const token = localStorage.getItem("token");

            const formData = new FormData();

            formData.append("file", file);

            // Step 1 - Upload File

            const uploadResponse = await api.post(
                "/upload/traveler-document",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "multipart/form-data"
                    }
                }
            );

            // Step 2 - Save URL in Traveler

            await api.put(
                `/travelers/${travelerId}/document`,
                {
                    document_url: uploadResponse.data.document_url
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Document Uploaded Successfully");

            navigate(-1);

        } catch (error) {

            console.log(error);

            if (error.response) {
                alert(error.response.data.detail);
            } else {
                alert("Upload Failed");
            }

        } finally {

            setLoading(false);

        }

    };

    return (

        <div className="flex justify-center items-center min-h-screen bg-gray-100">

            <form
                onSubmit={uploadDocument}
                className="bg-white p-8 rounded-lg shadow-lg w-96"
            >

                <h2 className="text-2xl font-bold mb-6 text-center">
                    Upload Traveler Document
                </h2>

                <input
                    type="file"
                    onChange={(e) => setFile(e.target.files[0])}
                    className="mb-6 w-full"
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded disabled:bg-gray-400"
                >
                    {loading ? "Uploading..." : "Upload Document"}
                </button>

            </form>

        </div>

    );

}

export default UploadTravelerDocument;