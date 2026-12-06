import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function BookAppointment() {

  const hospitalId = localStorage.getItem("hospital_id");

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [form, setForm] = useState({
    hospital_id: Number(hospitalId),
    doctor_id: "",
    appointment_date: "",
    appointment_time: "",
    status: "Pending",
  });

  const fetchAppointments = async () => {
    try {
      const res = await api.get("/appointments/my");
      setAppointments(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
        "Failed to load appointments"
      );
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await api.get("/doctors");
      setDoctors(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchAppointments();
    fetchDoctors();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/appointments/book", form);

      toast.success("Appointment booked successfully");

      setForm({
        hospital_id: Number(hospitalId),
        doctor_id: "",
        appointment_date: "",
        appointment_time: "",
        status: "Pending",
      });

      fetchAppointments();

    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
        "Booking failed"
      );
    }
  };

  const cancelAppointment = async (id) => {
    if (!window.confirm("Cancel this appointment?"))
      return;

    try {
      await api.delete(`/appointments/${id}`);

      toast.success("Appointment cancelled");

      fetchAppointments();

    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
        "Cancel failed"
      );
    }
  };

  return (
    <div>

      <h1 className="text-3xl font-bold mb-6">
        Book Appointment
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow rounded-xl p-6 mb-8"
      >

        <select
          name="doctor_id"
          value={form.doctor_id}
          onChange={handleChange}
          className="w-full border rounded-lg p-3 mb-4"
          required
        >
          <option value="">
            Select Doctor
          </option>

          {doctors.map((doctor) => (
            <option
              key={doctor.id}
              value={doctor.id}
            >
              {doctor.full_name}
            </option>
          ))}

        </select>

        <input
          type="date"
          name="appointment_date"
          value={form.appointment_date}
          onChange={handleChange}
          className="w-full border rounded-lg p-3 mb-4"
          required
        />

        <input
          type="time"
          name="appointment_time"
          value={form.appointment_time}
          onChange={handleChange}
          className="w-full border rounded-lg p-3 mb-4"
          required
        />

        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
        >
          Book Appointment
        </button>

      </form>

      <div className="bg-white shadow rounded-xl">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>
              <th className="p-3">Doctor</th>
              <th className="p-3">Date</th>
              <th className="p-3">Time</th>
              <th className="p-3">Status</th>
              <th className="p-3">Action</th>
            </tr>

          </thead>

          <tbody>

            {appointments.map((appointment) => (

              <tr
                key={appointment.id}
                className="border-t"
              >

                <td className="p-3">
                  {appointment.doctor_id}
                </td>

                <td className="p-3">
                  {appointment.appointment_date}
                </td>

                <td className="p-3">
                  {appointment.appointment_time}
                </td>

                <td className="p-3">
                  {appointment.status}
                </td>

                <td className="p-3">

                  {appointment.status !== "Completed" && (
                    <button
                      onClick={() =>
                        cancelAppointment(
                          appointment.id
                        )
                      }
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
                    >
                      Cancel
                    </button>
                  )}

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default BookAppointment;