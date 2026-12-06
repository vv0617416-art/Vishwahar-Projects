import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../services/api";

function AppointmentDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const fetchAppointment = async () => {
    try {
      const response = await api.get(`/appointments/${id}`);

      setAppointment(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to load appointment"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointment();
  }, [id]);

  // -----------------------------
  // PAYMENT
  // -----------------------------

  const handlePayment = async () => {
    try {
      setPaymentLoading(true);

      const response = await api.post(
        "/payments/create-checkout-session",
        {
          appointment_id: Number(id),
        }
      );

      window.location.href = response.data.checkout_url;
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to create payment session"
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  // -----------------------------
  // CANCEL APPOINTMENT
  // -----------------------------

  const handleCancel = async () => {
    try {
      await api.delete(`/appointments/${id}`);

      toast.success(
        "Appointment cancelled successfully"
      );

      fetchAppointment();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to cancel appointment"
      );
    }
  };

  // -----------------------------
  // PAYMENT RESULT
  // -----------------------------

  useEffect(() => {
    const paymentStatus = searchParams.get("payment");

    if (paymentStatus === "success") {
      toast.success(
        "Payment completed. Waiting for confirmation."
      );

      fetchAppointment();
    }

    if (paymentStatus === "cancelled") {
      toast.error("Payment was cancelled.");
    }
  }, [searchParams]);

  // -----------------------------
  // LOADING
  // -----------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <p className="text-slate-600">
          Loading appointment...
        </p>
      </div>
    );
  }

  // -----------------------------
  // NOT FOUND
  // -----------------------------

  if (!appointment) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow p-8 text-center">
          <p className="text-slate-600 mb-5">
            Appointment not found.
          </p>

          <Link
            to="/appointments"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-semibold"
          >
            My Appointments
          </Link>
        </div>
      </div>
    );
  }

  // -----------------------------
  // SAFE VALUES
  // -----------------------------

  const serviceName =
    appointment.service_name ||
    appointment.service?.name ||
    appointment.service?.title ||
    "Appointment Service";

  const appointmentDate =
    appointment.appointment_date ||
    appointment.date ||
    appointment.slot?.date ||
    "Date not available";

  const startTime =
    appointment.start_time ||
    appointment.slot?.start_time ||
    "";

  const endTime =
    appointment.end_time ||
    appointment.slot?.end_time ||
    "";

  const appointmentTime =
    startTime && endTime
      ? `${startTime} - ${endTime}`
      : startTime || endTime || "Time not available";

  // -----------------------------
  // UI
  // -----------------------------

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-3xl mx-auto">

        <div className="bg-white rounded-xl shadow-lg p-8">

          {/* HEADER */}

          <div className="flex justify-between items-start mb-8">

            <div>
              <p className="text-sm text-blue-600 font-semibold">
                Appointment
              </p>

              <h1 className="text-3xl font-bold text-slate-800 mt-1">
                Appointment #{appointment.id}
              </h1>
            </div>

            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold ${
                appointment.status === "BOOKED"
                  ? "bg-blue-100 text-blue-700"
                  : appointment.status === "COMPLETED"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {appointment.status}
            </span>

          </div>

          {/* DETAILS */}

          <div className="space-y-6">

            {/* SERVICE */}

            <div className="border-b pb-5">
              <p className="text-sm text-slate-500">
                Service
              </p>

              <p className="text-lg font-semibold text-slate-800 mt-1">
                {serviceName}
              </p>
            </div>

            {/* DATE + TIME */}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

              <div>
                <p className="text-sm text-slate-500">
                  Date
                </p>

                <p className="font-semibold text-slate-800 mt-1">
                  {appointmentDate}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Time
                </p>

                <p className="font-semibold text-slate-800 mt-1">
                  {appointmentTime}
                </p>
              </div>

            </div>

            {/* NOTES */}

            <div>
              <p className="text-sm text-slate-500">
                Notes
              </p>

              <p className="text-slate-700 mt-1">
                {appointment.notes || "No notes"}
              </p>
            </div>

          </div>

          {/* ACTIONS */}

          <div className="flex flex-col sm:flex-row gap-3 mt-8">

            {appointment.status === "BOOKED" && (
              <>
                <button
                  onClick={handlePayment}
                  disabled={paymentLoading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg disabled:opacity-50"
                >
                  {paymentLoading
                    ? "Processing..."
                    : "Pay Now"}
                </button>

                <button
                  onClick={handleCancel}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg"
                >
                  Cancel Appointment
                </button>
              </>
            )}

            <Link
              to="/appointments"
              className="text-center bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-3 px-6 rounded-lg"
            >
              My Appointments
            </Link>

          </div>

        </div>

      </div>
    </div>
  );
}

export default AppointmentDetails;