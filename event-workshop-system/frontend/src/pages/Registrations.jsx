import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import {
  getRegistrations,
  cancelRegistration,
} from "../services/registration";


const Registrations = () => {
  const navigate = useNavigate();

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);


  useEffect(() => {
    loadRegistrations();
  }, []);


  const loadRegistrations = async () => {
    try {
      setLoading(true);

      const data = await getRegistrations();

      setRegistrations(data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to load registrations"
      );
    } finally {
      setLoading(false);
    }
  };


  const handleCancel = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this registration?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancellingId(id);

      await cancelRegistration(id);

      toast.success(
        "Registration cancelled successfully"
      );

      await loadRegistrations();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to cancel registration"
      );
    } finally {
      setCancellingId(null);
    }
  };


  const getStatusClass = (status) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-600";
    }
  };


  return (
    <div className="min-h-screen bg-gray-100">

      {/* Page Header */}

      <div className="bg-white border-b border-gray-200">

        <div className="w-full px-8 py-7">

          <h1 className="text-3xl font-bold text-gray-900">
            My Registrations
          </h1>

          <p className="text-gray-500 mt-1">
            View and manage your workshop registrations.
          </p>

        </div>

      </div>


      <main className="w-full px-8 py-7">

        {/* Summary */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">

          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-5">

            <p className="text-sm text-gray-500">
              Total
            </p>

            <p className="text-2xl font-bold text-gray-900 mt-2">
              {registrations.length}
            </p>

          </div>


          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-5">

            <p className="text-sm text-gray-500">
              Confirmed
            </p>

            <p className="text-2xl font-bold text-green-600 mt-2">
              {
                registrations.filter(
                  (item) =>
                    item.status === "confirmed"
                ).length
              }
            </p>

          </div>


          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-5">

            <p className="text-sm text-gray-500">
              Pending
            </p>

            <p className="text-2xl font-bold text-yellow-600 mt-2">
              {
                registrations.filter(
                  (item) =>
                    item.status === "pending"
                ).length
              }
            </p>

          </div>

        </div>


        {/* Registration List */}

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">

          <div className="px-6 py-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

            <div>

              <h2 className="text-xl font-semibold text-gray-900">
                Registration History
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Your workshop registration details.
              </p>

            </div>


            <button
              onClick={() =>
                navigate("/workshops")
              }
              className="h-10 px-4 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
            >
              Browse Workshops
            </button>

          </div>


          {loading ? (

            <div className="p-12 text-center">

              <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto" />

              <p className="text-sm text-gray-500 mt-4">
                Loading registrations...
              </p>

            </div>

          ) : registrations.length === 0 ? (

            <div className="p-12 text-center">

              <h3 className="text-lg font-semibold text-gray-800">
                No registrations yet
              </h3>

              <p className="text-sm text-gray-500 mt-2">
                You have not registered for any workshops.
              </p>

              <button
                onClick={() =>
                  navigate("/workshops")
                }
                className="mt-5 h-10 px-5 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
              >
                Browse Workshops
              </button>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead>

                  <tr className="bg-gray-50 border-b border-gray-200">

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Registration
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Workshop
                    </th>

                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Status
                    </th>

                    <th className="text-right px-6 py-4 text-xs font-semibold text-gray-500 uppercase">
                      Action
                    </th>

                  </tr>

                </thead>


                <tbody className="divide-y divide-gray-200">

                  {registrations.map(
                    (registration) => (

                      <tr
                        key={registration.id}
                        className="hover:bg-gray-50 transition"
                      >

                        <td className="px-6 py-5">

                          <p className="text-sm font-semibold text-gray-900">
                            #{registration.id}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            Registration
                          </p>

                        </td>


                        <td className="px-6 py-5">

                          <p className="text-sm font-medium text-gray-800">
                            {registration.workshop?.title ||
                              registration.workshop_title ||
                              `Workshop #${registration.workshop_id}`}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            Workshop ID:{" "}
                            {registration.workshop_id}
                          </p>

                        </td>


                        <td className="px-6 py-5">

                          <span
                            className={`inline-flex px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${getStatusClass(
                              registration.status
                            )}`}
                          >
                            {registration.status}
                          </span>

                        </td>


                        <td className="px-6 py-5 text-right">

                          <div className="flex items-center justify-end gap-2">

                            <button
                              onClick={() =>
                                navigate(
                                  `/registrations/${registration.id}`
                                )
                              }
                              className="h-9 px-4 rounded-md border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition"
                            >
                              View
                            </button>


                            {registration.status !==
                              "cancelled" && (
                              <button
                                onClick={() =>
                                  handleCancel(
                                    registration.id
                                  )
                                }
                                disabled={
                                  cancellingId ===
                                  registration.id
                                }
                                className="h-9 px-4 rounded-md border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition disabled:opacity-50"
                              >
                                {cancellingId ===
                                registration.id
                                  ? "Cancelling..."
                                  : "Cancel"}
                              </button>
                            )}

                          </div>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </main>

    </div>
  );
};


export default Registrations;