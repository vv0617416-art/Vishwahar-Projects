import { useEffect, useState } from "react";
import api from "../api/api";
import Loading from "../components/Loading";

function AdminRefunds() {

    const [refunds, setRefunds] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadRefunds();
    }, []);

    const loadRefunds = async () => {

        try {

            const token = localStorage.getItem("token");

            const response = await api.get(
                "/refunds",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setRefunds(response.data);

        } catch (error) {

            console.log(error);

            alert("Unable to load refunds");

        } finally {

            setLoading(false);

        }

    };

    const completeRefund = async (refundId) => {

        try {

            const token = localStorage.getItem("token");

            await api.put(
                `/refunds/${refundId}/complete`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            alert("Refund Completed Successfully");

            loadRefunds();

        } catch (error) {

            console.log(error);

            if (error.response) {
                alert(error.response.data.detail);
            } else {
                alert("Unable to complete refund");
            }

        }

    };

    if (loading) {
        return <Loading />;
    }

    return (

        <div className="max-w-7xl mx-auto p-8">

            <h1 className="text-4xl font-bold mb-8">
                Refund Management
            </h1>

            <table className="w-full border shadow-lg">

                <thead className="bg-blue-600 text-white">

                    <tr>
                        <th className="p-3">Booking ID</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Reason</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Action</th>
                    </tr>

                </thead>

                <tbody>

                    {refunds.length === 0 ? (

                        <tr>
                            <td colSpan={5} className="p-5 text-center text-gray-400">
                                No refund requests found.
                            </td>
                        </tr>

                    ) : (

                        refunds.map((refund) => (

                            <tr
                                key={refund.id}
                                className="border-b text-center"
                            >

                                <td className="p-3">
                                    {refund.booking_id}
                                </td>

                                <td className="p-3">
                                    ₹ {refund.amount}
                                </td>

                                <td className="p-3">
                                    {refund.reason}
                                </td>

                                <td className="p-3">
                                    {refund.status}
                                </td>

                                <td className="p-3">

                                    {
                                        refund.status === "completed" ? (

                                            <button
                                                disabled
                                                className="bg-gray-500 text-white px-3 py-1 rounded cursor-not-allowed"
                                            >
                                                Completed
                                            </button>

                                        ) : (

                                            <button
                                                onClick={() => completeRefund(refund.id)}
                                                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
                                            >
                                                Complete
                                            </button>

                                        )
                                    }

                                </td>

                            </tr>

                        ))

                    )}

                </tbody>

            </table>

        </div>

    );

}

export default AdminRefunds;
