import { useEffect, useState } from "react";
import api from "../api/api";
import Loading from "../components/Loading";

function AdminPackages() {

    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        title: "",
        destination: "",
        description: "",
        duration: "",
        package_price: "",
        max_capacity: "",
        available_slots: "",
        image_url: ""
    });

    const [editId, setEditId] = useState(null);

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

    const createPackage = async () => {

        try {

            const token = localStorage.getItem("token");

            await api.post(
                "/packages",
                {
                    title: formData.title,
                    destination: formData.destination,
                    description: formData.description,
                    duration: formData.duration,
                    package_price: Number(formData.package_price),
                    max_capacity: Number(formData.max_capacity),
                    available_slots: Number(formData.available_slots),
                    image_url: formData.image_url
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Package Created Successfully");

            setFormData({
                title: "",
                destination: "",
                description: "",
                duration: "",
                package_price: "",
                max_capacity: "",
                available_slots: "",
                image_url: ""
            });

            setShowForm(false);

            loadPackages();

        } catch (error) {

            console.log(error);

            if (error.response) {
                alert(error.response.data.detail);
            } else {
                alert("Unable to create package");
            }

        }

    };

    const editPackage = (pkg) => {

        setEditId(pkg.id);

        setFormData({
            title: pkg.title,
            destination: pkg.destination,
            description: pkg.description,
            duration: pkg.duration,
            package_price: pkg.package_price,
            max_capacity: pkg.max_capacity,
            available_slots: pkg.available_slots,
            image_url: pkg.image_url || ""
        });

        setShowForm(true);

    };

    const updatePackage = async () => {

        try {

            const token = localStorage.getItem("token");

            await api.put(

                `/packages/${editId}`,

                {
                    title: formData.title,
                    destination: formData.destination,
                    description: formData.description,
                    duration: formData.duration,
                    package_price: Number(formData.package_price),
                    max_capacity: Number(formData.max_capacity),
                    available_slots: Number(formData.available_slots),
                    image_url: formData.image_url
                },

                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }

            );

            alert("Package Updated Successfully");

            setEditId(null);

            setShowForm(false);

            loadPackages();

        } catch (error) {

            console.log(error);

            alert("Unable to update package");

        }

    };

    const deletePackage = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this package?"
        );

        if (!confirmDelete) {
            return;
        }

        try {

            const token = localStorage.getItem("token");

            await api.delete(
                `/packages/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Package Deleted Successfully");

            loadPackages();

        } catch (error) {

            console.log(error);

            if (error.response) {
                alert(error.response.data.detail);
            } else {
                alert("Unable to delete package");
            }

        }

    };

    const cancelForm = () => {
        setEditId(null);
        setShowForm(false);
        setFormData({
            title: "",
            destination: "",
            description: "",
            duration: "",
            package_price: "",
            max_capacity: "",
            available_slots: "",
            image_url: ""
        });
    };

    if (loading) {
        return <Loading />;
    }

    return (
        <div className="p-6">

            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">
                    Manage Packages
                </h1>

                <button
                    onClick={() => {
                        setEditId(null);
                        setShowForm(!showForm);
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded"
                >
                    {showForm ? "Close Form" : "+ Add Package"}
                </button>
            </div>

            {showForm && (
                <div className="bg-white shadow rounded-lg p-6 mb-8">
                    <h2 className="text-lg font-semibold mb-4">
                        {editId ? "Edit Package" : "Create New Package"}
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        <input
                            type="text"
                            placeholder="Title"
                            value={formData.title}
                            onChange={(e) =>
                                setFormData({ ...formData, title: e.target.value })
                            }
                            className="border p-2 rounded"
                        />

                        <input
                            type="text"
                            placeholder="Destination"
                            value={formData.destination}
                            onChange={(e) =>
                                setFormData({ ...formData, destination: e.target.value })
                            }
                            className="border p-2 rounded"
                        />

                        <input
                            type="text"
                            placeholder="Duration (e.g. 5 Days / 4 Nights)"
                            value={formData.duration}
                            onChange={(e) =>
                                setFormData({ ...formData, duration: e.target.value })
                            }
                            className="border p-2 rounded"
                        />

                        <input
                            type="number"
                            placeholder="Package Price"
                            value={formData.package_price}
                            onChange={(e) =>
                                setFormData({ ...formData, package_price: e.target.value })
                            }
                            className="border p-2 rounded"
                        />

                        <input
                            type="number"
                            placeholder="Max Capacity"
                            value={formData.max_capacity}
                            onChange={(e) =>
                                setFormData({ ...formData, max_capacity: e.target.value })
                            }
                            className="border p-2 rounded"
                        />

                        <input
                            type="number"
                            placeholder="Available Slots"
                            value={formData.available_slots}
                            onChange={(e) =>
                                setFormData({ ...formData, available_slots: e.target.value })
                            }
                            className="border p-2 rounded"
                        />

                        <input
                            type="text"
                            placeholder="Image URL"
                            value={formData.image_url}
                            onChange={(e) =>
                                setFormData({ ...formData, image_url: e.target.value })
                            }
                            className="border p-2 rounded md:col-span-2"
                        />

                        <textarea
                            placeholder="Description"
                            value={formData.description}
                            onChange={(e) =>
                                setFormData({ ...formData, description: e.target.value })
                            }
                            className="border p-2 rounded md:col-span-2"
                            rows={3}
                        />

                    </div>

                    <div className="flex gap-3 mt-5">
                        <button
                            onClick={editId ? updatePackage : createPackage}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded"
                        >
                            {editId ? "Update Package" : "Save Package"}
                        </button>

                        <button
                            onClick={cancelForm}
                            className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-5 py-2 rounded"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            <div className="bg-white shadow rounded-lg overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-3">Title</th>
                            <th className="p-3">Destination</th>
                            <th className="p-3">Duration</th>
                            <th className="p-3">Price</th>
                            <th className="p-3">Capacity</th>
                            <th className="p-3">Slots</th>
                            <th className="p-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {packages.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="p-5 text-center text-gray-400">
                                    No packages found.
                                </td>
                            </tr>
                        ) : (
                            packages.map((pkg) => (
                                <tr key={pkg.id} className="border-t">
                                    <td className="p-3 font-medium">{pkg.title}</td>
                                    <td className="p-3">{pkg.destination}</td>
                                    <td className="p-3">{pkg.duration}</td>
                                    <td className="p-3">₹ {pkg.package_price}</td>
                                    <td className="p-3">{pkg.max_capacity}</td>
                                    <td className="p-3">{pkg.available_slots}</td>
                                    <td className="p-3 flex gap-2">
                                        <button
                                            onClick={() => editPackage(pkg)}
                                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                                        >
                                            Edit
                                        </button>

                                        <button
                                            onClick={() => deletePackage(pkg.id)}
                                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

        </div>
    );
}

export default AdminPackages;
