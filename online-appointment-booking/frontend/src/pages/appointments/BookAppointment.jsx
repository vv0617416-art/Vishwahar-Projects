import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../services/api";

function BookAppointment() {
  const { serviceId } = useParams();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // ---------------------------------------------------------
  // GET SERVICE
  // ---------------------------------------------------------
  useEffect(() => {
    const fetchService = async () => {
      try {
        const response = await api.get(`/services/${serviceId}`);

        setService(response.data);
      } catch (error) {
        toast.error(
          error.response?.data?.detail ||
            "Failed to load service"
        );
      }
    };

    fetchService();
  }, [serviceId]);

  // ---------------------------------------------------------
  // GET AVAILABLE SLOTS
  // ---------------------------------------------------------
  useEffect(() => {
    if (!date || !serviceId) {
      setSlots([]);
      setSelectedSlot(null);
      return;
    }

    const fetchSlots = async () => {
      try {
        setLoadingSlots(true);
        setSelectedSlot(null);
        setSlots([]);

        const response = await api.get(
          "/availability/slots",
          {
            params: {
              service_id: Number(serviceId),
              date: date,
            },
          }
        );

        console.log("Available slots:", response.data);

        setSlots(response.data || []);
      } catch (error) {
        console.error(
          "Slot API error:",
          error.response?.data || error
        );

        setSlots([]);

        toast.error(
          error.response?.data?.detail ||
            "Failed to load available slots"
        );
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [date, serviceId]);

  // ---------------------------------------------------------
  // DATE CHANGE
  // ---------------------------------------------------------
  const handleDateChange = (e) => {
    setDate(e.target.value);
    setSelectedSlot(null);
    setSlots([]);
  };

  // ---------------------------------------------------------
  // BOOK APPOINTMENT
  // ---------------------------------------------------------
  const handleBooking = async () => {
    if (!date) {
      toast.error("Please select a date");
      return;
    }

    if (!selectedSlot) {
      toast.error("Please select an available slot");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post(
        "/appointments",
        {
          service_id: Number(serviceId),
          slot_id: Number(selectedSlot.id),
          notes: notes.trim() || null,
        }
      );

      toast.success(
        "Appointment booked successfully!"
      );

      navigate(
        `/appointments/${response.data.id}`
      );
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to book appointment"
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------------------------------
  // LOADING
  // ---------------------------------------------------------
  if (!service) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <p className="text-slate-600">
          Loading service...
        </p>
      </div>
    );
  }

  // ---------------------------------------------------------
  // UI
  // ---------------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-4xl mx-auto">

        <div className="bg-white rounded-xl shadow-lg p-8">

          {/* Title */}
          <h1 className="text-3xl font-bold text-slate-800">
            Book Appointment
          </h1>

          {/* Service */}
          <div className="mt-6 bg-slate-50 rounded-lg p-5">

            <h2 className="text-xl font-semibold text-slate-800">
              {service.name}
            </h2>

            <p className="text-slate-500 mt-2">
              {service.description ||
                "No description available"}
            </p>

            <div className="flex gap-8 mt-4">

              <p className="font-semibold text-blue-600">
                ₹{Number(service.price).toFixed(2)}
              </p>

              <p className="text-slate-600">
                {service.duration_minutes} minutes
              </p>

            </div>

          </div>

          {/* Date */}
          <div className="mt-8">

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Select Date
            </label>

            <input
              type="date"
              value={date}
              onChange={handleDateChange}
              min={
                new Date()
                  .toISOString()
                  .split("T")[0]
              }
              className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />

          </div>

          {/* Available Slots */}
          {date && (
            <div className="mt-8">

              <h2 className="text-lg font-semibold text-slate-800 mb-4">
                Available Slots
              </h2>

              {loadingSlots ? (
                <div className="bg-slate-50 rounded-lg p-6 text-center">
                  <p className="text-slate-500">
                    Loading available slots...
                  </p>
                </div>
              ) : slots.length === 0 ? (
                <div className="bg-slate-50 rounded-lg p-6 text-center">
                  <p className="text-slate-500">
                    No available slots for this date.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">

                  {slots.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() =>
                        setSelectedSlot(slot)
                      }
                      className={`border rounded-lg p-4 font-semibold transition ${
                        selectedSlot?.id === slot.id
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-slate-700 border-slate-300 hover:border-blue-500 hover:bg-blue-50"
                      }`}
                    >
                      {slot.start_time} -{" "}
                      {slot.end_time}
                    </button>
                  ))}

                </div>
              )}

            </div>
          )}

          {/* Notes */}
          <div className="mt-8">

            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Notes
            </label>

            <textarea
              value={notes}
              onChange={(e) =>
                setNotes(e.target.value)
              }
              placeholder="Enter appointment notes"
              rows={4}
              maxLength={500}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />

          </div>

          {/* Book */}
          <button
            type="button"
            onClick={handleBooking}
            disabled={
              loading || !selectedSlot
            }
            className="w-full mt-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? "Booking..."
              : "Book Appointment"}
          </button>

        </div>

      </div>
    </div>
  );
}

export default BookAppointment;