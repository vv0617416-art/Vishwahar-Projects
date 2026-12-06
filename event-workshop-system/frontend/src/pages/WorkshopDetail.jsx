import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import { getWorkshopById } from "../services/workshop";
import { createRegistration } from "../services/registration";

const WorkshopDetail = () => {
  const { workshopId } = useParams();
  const navigate = useNavigate();

  const [workshop, setWorkshop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    loadWorkshop();
  }, [workshopId]);

  const loadWorkshop = async () => {
    try {
      setLoading(true);

      const data = await getWorkshopById(workshopId);

      setWorkshop(data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to load workshop"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    try {
      setRegistering(true);

      // IMPORTANT:
      // Backend expects POST /registrations/{workshop_id}
      const registration = await createRegistration(
        Number(workshopId)
      );

      toast.success(
        "Registration created successfully"
      );

      navigate(`/checkout/${registration.id}`);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Registration failed"
      );
    } finally {
      setRegistering(false);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "upcoming":
        return "bg-green-100 text-green-700";

      case "ongoing":
        return "bg-blue-100 text-blue-700";

      case "completed":
        return "bg-gray-100 text-gray-600";

      case "cancelled":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto" />

          <p className="text-sm text-gray-500 mt-4">
            Loading workshop...
          </p>
        </div>
      </div>
    );
  }

  if (!workshop) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="bg-white border border-gray-200 rounded-lg p-10 text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              Workshop not found
            </h2>

            <button
              onClick={() => navigate("/workshops")}
              className="mt-5 px-5 py-2.5 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Back to Workshops
            </button>
          </div>
        </div>
      </div>
    );
  }

  const seatPercentage =
    workshop.capacity > 0
      ? Math.min(
          100,
          (workshop.available_seats /
            workshop.capacity) *
            100
        )
      : 0;

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Page Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-8">

          <button
            onClick={() => navigate("/workshops")}
            className="text-sm text-blue-600 font-medium hover:text-blue-700"
          >
            ← Back to Workshops
          </button>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5 mt-5">

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {workshop.title}
              </h1>

              <p className="text-gray-500 mt-2">
                Speaker: {workshop.speaker}
              </p>
            </div>

            <span
              className={`self-start px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${getStatusClass(
                workshop.status
              )}`}
            >
              {workshop.status}
            </span>

          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Details */}
          <div className="lg:col-span-2 space-y-6">

            {/* Description */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">

              <h2 className="text-xl font-semibold text-gray-900">
                Workshop Details
              </h2>

              <p className="text-gray-600 text-sm leading-7 mt-4">
                {workshop.description}
              </p>

            </div>

            {/* Information */}
            <div className="bg-white border border-gray-200 rounded-lg p-6">

              <h2 className="text-xl font-semibold text-gray-900 mb-6">
                Workshop Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

                <div>
                  <p className="text-xs text-gray-500">
                    Speaker
                  </p>

                  <p className="text-sm font-semibold text-gray-800 mt-1">
                    {workshop.speaker}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Date
                  </p>

                  <p className="text-sm font-semibold text-gray-800 mt-1">
                    {workshop.date}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Start Time
                  </p>

                  <p className="text-sm font-semibold text-gray-800 mt-1">
                    {workshop.start_time}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    End Time
                  </p>

                  <p className="text-sm font-semibold text-gray-800 mt-1">
                    {workshop.end_time}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Capacity
                  </p>

                  <p className="text-sm font-semibold text-gray-800 mt-1">
                    {workshop.capacity}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Available Seats
                  </p>

                  <p className="text-sm font-semibold text-gray-800 mt-1">
                    {workshop.available_seats}
                  </p>
                </div>

              </div>
            </div>

          </div>

          {/* Registration Card */}
          <div>
            <div className="bg-white border border-gray-200 rounded-lg p-6">

              <h2 className="text-xl font-semibold text-gray-900">
                Registration
              </h2>

              {/* Price */}
              <div className="mt-5 pb-5 border-b border-gray-200">

                <p className="text-xs text-gray-500">
                  Workshop Price
                </p>

                <p className="text-3xl font-bold text-gray-900 mt-1">
                  ₹{workshop.price}
                </p>

              </div>

              {/* Seats */}
              <div className="mt-5">

                <div className="flex items-center justify-between">

                  <p className="text-sm text-gray-600">
                    Available Seats
                  </p>

                  <p className="text-sm font-semibold text-gray-800">
                    {workshop.available_seats} /{" "}
                    {workshop.capacity}
                  </p>

                </div>

                <div className="h-2 bg-gray-200 rounded-full overflow-hidden mt-3">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{
                      width: `${seatPercentage}%`,
                    }}
                  />
                </div>

              </div>

              {/* Register */}
              <button
                onClick={handleRegister}
                disabled={
                  registering ||
                  workshop.available_seats <= 0 ||
                  workshop.status !== "upcoming"
                }
                className="w-full h-11 mt-7 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
              >
                {registering
                  ? "Registering..."
                  : workshop.available_seats <= 0
                  ? "Workshop Full"
                  : workshop.status !== "upcoming"
                  ? "Registration Unavailable"
                  : "Register Now"}
              </button>

              <p className="text-xs text-gray-500 text-center mt-3">
                Payment is required to confirm your
                registration.
              </p>

            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default WorkshopDetail;