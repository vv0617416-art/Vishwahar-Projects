import { useEffect, useState } from "react";

import api from "../api/api";

function AssignGuide() {

    const [packages, setPackages] = useState([]);
    const [guides, setGuides] = useState([]);

    const [packageId, setPackageId] = useState("");
    const [guideId, setGuideId] = useState("");

    useEffect(() => {

        loadPackages();
        loadGuides();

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

        }

    };

    const loadGuides = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await api.get(
                "/guides",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setGuides(response.data);

        } catch (error) {

            console.log(error);

            alert("Unable to load guides");

        }

    };

    const assignGuide = async (e) => {

        e.preventDefault();

        try {

            const token = localStorage.getItem("token");

            await api.post(
                "/guides/assign",
                {
                    package_id: Number(packageId),
                    guide_id: Number(guideId)
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Guide Assigned Successfully");

            setPackageId("");
            setGuideId("");

        } catch (error) {

            console.log(error);

            if (error.response) {

                alert(error.response.data.detail);

            } else {

                alert("Assignment Failed");

            }

        }

    };

    return (

        <div className="max-w-3xl mx-auto mt-10">

            <div className="bg-white shadow-lg rounded-lg p-8">

                <h1 className="text-3xl font-bold text-center mb-8">
                    Assign Tour Guide
                </h1>

                <form
                    onSubmit={assignGuide}
                    className="space-y-6"
                >

                    <div>

                        <label className="block font-semibold mb-2">
                            Select Package
                        </label>

                        <select
                            value={packageId}
                            onChange={(e) => setPackageId(e.target.value)}
                            className="w-full border rounded p-3"
                            required
                        >

                            <option value="">
                                Select Package
                            </option>

                            {

                                packages.map((pkg) => (

                                    <option
                                        key={pkg.id}
                                        value={pkg.id}
                                    >
                                        {pkg.title}
                                    </option>

                                ))

                            }

                        </select>

                    </div>

                    <div>

                        <label className="block font-semibold mb-2">
                            Select Guide
                        </label>

                        <select
                            value={guideId}
                            onChange={(e) => setGuideId(e.target.value)}
                            className="w-full border rounded p-3"
                            required
                        >

                            <option value="">
                                Select Guide
                            </option>

                            {

                                guides.map((guide) => (

                                    <option
                                        key={guide.id}
                                        value={guide.id}
                                    >
                                        {guide.guide_name}
                                    </option>

                                ))

                            }

                        </select>

                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded"
                    >
                        Assign Guide
                    </button>

                </form>

            </div>

        </div>

    );

}

export default AssignGuide;