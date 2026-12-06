import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";

function Appointments() {
  const [appointments, setAppointments] = useState([]);

  const [form, setForm] = useState({
    patient_id: "",
    doctor_id: "",
    appointment_date: "",
  });

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await api.get("/appointments/all");
      setAppointments(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const createAppointment = async (e) => {
    e.preventDefault();

    try {
      await api.post("/appointments/create", {
        patient_id: Number(form.patient_id),
        doctor_id: Number(form.doctor_id),
        appointment_date: form.appointment_date,
      });

      alert("Appointment Created");

      setForm({
        patient_id: "",
        doctor_id: "",
        appointment_date: "",
      });

      fetchAppointments();
    } catch (error) {
      alert(
        error.response?.data?.detail ||
          "Failed to create appointment"
      );
    }
  };

  const completeAppointment = async (id) => {
    try {
      await api.put(`/appointments/complete/${id}`);

      alert("Appointment Completed");

      fetchAppointments();
    } catch (error) {
      console.error(error);
      alert("Failed to complete appointment");
    }
  };

  const cancelAppointment = async (id) => {
    try {
      await api.put(`/appointments/cancel/${id}`);

      alert("Appointment Cancelled");

      fetchAppointments();
    } catch (error) {
      console.error(error);
      alert("Failed to cancel appointment");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <Navbar />

      <h1 className="text-5xl font-bold text-blue-600 mb-8">
        Appointments
      </h1>

      <div className="bg-white shadow-lg rounded-xl p-6 mb-8 max-w-xl">
        <h2 className="text-2xl font-semibold mb-4">
          Book Appointment
        </h2>

        <form
          onSubmit={createAppointment}
          className="space-y-4"
        >
          <input
            type="number"
            name="patient_id"
            placeholder="Patient ID"
            value={form.patient_id}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />

          <input
            type="number"
            name="doctor_id"
            placeholder="Doctor ID"
            value={form.doctor_id}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />

          <input
            type="datetime-local"
            name="appointment_date"
            value={form.appointment_date}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3"
          />

          <button
            type="submit"
            className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
          >
            Book Appointment
          </button>
        </form>
      </div>

      <div className="bg-white shadow-lg rounded-xl p-6">
        <h2 className="text-2xl font-semibold mb-4">
          Appointment List
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-blue-600 text-white">
                <th className="p-3">ID</th>
                <th className="p-3">Patient ID</th>
                <th className="p-3">Doctor ID</th>
                <th className="p-3">Date</th>
                <th className="p-3">Status</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {appointments.map((appointment) => (
                <tr
                  key={appointment.id}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="p-3">
                    {appointment.id}
                  </td>

                  <td className="p-3">
                    {appointment.patient_id}
                  </td>

                  <td className="p-3">
                    {appointment.doctor_id}
                  </td>

                  <td className="p-3">
                    {appointment.appointment_date}
                  </td>

                  <td className="p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        appointment.status ===
                        "completed"
                          ? "bg-green-100 text-green-700"
                          : appointment.status ===
                            "canceled"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {appointment.status}
                    </span>
                  </td>

                  <td className="p-3 flex gap-2">
                    <button
                      onClick={() =>
                        completeAppointment(
                          appointment.id
                        )
                      }
                      disabled={
                        appointment.status !==
                        "scheduled"
                      }
                      className="bg-green-600 text-white px-3 py-1 rounded disabled:bg-gray-400"
                    >
                      Complete
                    </button>

                    <button
                      onClick={() =>
                        cancelAppointment(
                          appointment.id
                        )
                      }
                      disabled={
                        appointment.status !==
                        "scheduled"
                      }
                      className="bg-red-600 text-white px-3 py-1 rounded disabled:bg-gray-400"
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {appointments.length === 0 && (
            <p className="text-center text-gray-500 py-6">
              No Appointments Found
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Appointments;