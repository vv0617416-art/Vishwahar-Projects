import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import {
  getRegistrationById,
  cancelRegistration,
} from "../services/registration";

import { getWorkshopById } from "../services/workshop";

const RegistrationDetail = () => {
  const { registrationId } = useParams();
  const navigate = useNavigate();

  const [registration, setRegistration] = useState(null);
  const [workshop, setWorkshop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    loadRegistration();
  }, [registrationId]);

  const loadRegistration = async () => {
    try {
      setLoading(true);

      const registrationData = await getRegistrationById(
        registrationId
      );

      setRegistration(registrationData);

      // Fetch workshop details using workshop_id
      if (registrationData?.workshop_id) {
        try {
          const workshopData = await getWorkshopById(
            registrationData.workshop_id
          );

          setWorkshop(workshopData);
        } catch (workshopError) {
          console.error(
            "Failed to load workshop:",
            workshopError
          );
          setWorkshop(null);
        }
      }
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to load registration"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this registration?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancelling(true);

      await cancelRegistration(registrationId);

      toast.success(
        "Registration cancelled successfully"
      );

      await loadRegistration();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to cancel registration"
      );
    } finally {
      setCancelling(false);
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

  const formatDate = (date) => {
    if (!date) {
      return "Not available";
    }

    const formattedDate = new Date(date);

    if (Number.isNaN(formattedDate.getTime())) {
      return date;
    }

    return formattedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (time) => {
    if (!time) {
      return "Not available";
    }

    const parts = time.split(":");

    if (parts.length < 2) {
      return time;
    }

    const hours = Number(parts[0]);
    const minutes = parts[1];

    const date = new Date();

    date.setHours(hours, Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto" />

          <p className="text-sm text-gray-500 mt-4">
            Loading registration...
          </p>
        </div>
      </div>
    );
  }

  if (!registration) {
    return (
      <div className="min-h-screen bg-gray-100">
        <main className="w-full px-8 py-10">
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-10 text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              Registration not found
            </h2>

            <button
              onClick={() => navigate("/registrations")}
              className="mt-5 h-10 px-5 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Back to Registrations
            </button>
          </div>
        </main>
      </div>
    );
  }

  const workshopTitle =
    workshop?.title ||
    registration.workshop_title ||
    `Workshop #${registration.workshop_id}`;

  const price =
    workshop?.price ??
    registration.amount ??
    registration.price ??
    0;

  /*
    Payment must be successful before registration
    becomes confirmed.
  */
  const paymentStatus =
    registration.payment?.status ||
    registration.payment_status ||
    (registration.status === "confirmed"
      ? "success"
      : "pending");

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Page Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="w-full px-8 py-7">

          <button
            onClick={() => navigate("/registrations")}
            className="text-sm text-blue-600 font-medium hover:text-blue-700"
          >
            ← Back to Registrations
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Registration Details
              </h1>

              <p className="text-gray-500 mt-1">
                Registration #{registration.id}
              </p>
            </div>

            <span
              className={`self-start px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${getStatusClass(
                registration.status
              )}`}
            >
              {registration.status}
            </span>
          </div>
        </div>
      </div>

      <main className="w-full px-8 py-8">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">

            {/* Workshop Information */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">

              <div className="px-6 py-5 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">
                  Workshop Information
                </h2>
              </div>

              <div className="p-6">

                <h3 className="text-xl font-semibold text-gray-900">
                  {workshopTitle}
                </h3>

                {workshop?.description && (
                  <p className="text-sm text-gray-600 leading-6 mt-3">
                    {workshop.description}
                  </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">

                  <div>
                    <p className="text-xs text-gray-500">
                      Speaker
                    </p>

                    <p className="text-sm font-semibold text-gray-800 mt-1">
                      {workshop?.speaker || "Not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Date
                    </p>

                    <p className="text-sm font-semibold text-gray-800 mt-1">
                      {formatDate(workshop?.date)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Start Time
                    </p>

                    <p className="text-sm font-semibold text-gray-800 mt-1">
                      {formatTime(workshop?.start_time)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      End Time
                    </p>

                    <p className="text-sm font-semibold text-gray-800 mt-1">
                      {formatTime(workshop?.end_time)}
                    </p>
                  </div>

                </div>
              </div>
            </div>

            {/* Registration Information */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">

              <div className="px-6 py-5 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">
                  Registration Information
                </h2>
              </div>

              <div className="p-6">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  <div>
                    <p className="text-xs text-gray-500">
                      Registration ID
                    </p>

                    <p className="text-sm font-semibold text-gray-800 mt-1">
                      #{registration.id}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      User ID
                    </p>

                    <p className="text-sm font-semibold text-gray-800 mt-1">
                      {registration.user_id}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Workshop ID
                    </p>

                    <p className="text-sm font-semibold text-gray-800 mt-1">
                      {registration.workshop_id}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Status
                    </p>

                    <span
                      className={`inline-flex mt-1 px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusClass(
                        registration.status
                      )}`}
                    >
                      {registration.status}
                    </span>
                  </div>

                </div>
              </div>
            </div>

          </div>

          {/* Registration Summary */}
          <div>

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">

              <div className="px-6 py-5 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">
                  Registration Summary
                </h2>
              </div>

              <div className="p-6">

                <p className="text-sm text-gray-500">
                  Workshop
                </p>

                <p className="text-base font-semibold text-gray-900 mt-1">
                  {workshopTitle}
                </p>

                <div className="border-t border-gray-200 mt-5 pt-5">

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      Registration Fee
                    </span>

                    <span className="text-sm font-semibold text-gray-900">
                      ₹{price}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <span className="text-base font-semibold text-gray-900">
                      Total
                    </span>

                    <span className="text-xl font-bold text-gray-900">
                      ₹{price}
                    </span>
                  </div>

                </div>

                {/* Payment Status */}
                <div className="mt-6 border border-gray-200 rounded-md p-4">

                  <p className="text-xs text-gray-500">
                    Payment Status
                  </p>

                  <p className="text-sm font-semibold text-gray-800 mt-1 capitalize">
                    {paymentStatus}
                  </p>

                </div>

                {/* Actions */}
                <div className="mt-6 space-y-3">

                  {registration.status === "pending" && (
                    <button
                      onClick={() =>
                        navigate(
                          `/checkout/${registration.id}`
                        )
                      }
                      className="w-full h-11 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition"
                    >
                      Proceed to Payment
                    </button>
                  )}

                  {registration.status !== "cancelled" && (
                    <button
                      onClick={handleCancel}
                      disabled={cancelling}
                      className="w-full h-11 rounded-md border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition disabled:opacity-50"
                    >
                      {cancelling
                        ? "Cancelling..."
                        : "Cancel Registration"}
                    </button>
                  )}

                </div>

              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
};

export default RegistrationDetail;