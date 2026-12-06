import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../services/api";

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAppointments = async () => {
    try {
      const response = await api.get("/appointments?page=1&limit=10");

      setAppointments(response.data.items);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to load appointments"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600">
          Loading appointments...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-7xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">
            My Appointments
          </h1>

          <p className="text-slate-500 mt-2">
            View your appointment history
          </p>
        </div>

        {appointments.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-10 text-center">
            <p className="text-slate-500 mb-5">
              You don't have any appointments.
            </p>

            <Link
              to="/services"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg"
            >
              Browse Services
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow overflow-hidden">

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="bg-slate-50">

                  <tr>
                    <th className="text-left px-6 py-4">
                      ID
                    </th>

                    <th className="text-left px-6 py-4">
                      Service
                    </th>

                    <th className="text-left px-6 py-4">
                      Date
                    </th>

                    <th className="text-left px-6 py-4">
                      Time
                    </th>

                    <th className="text-left px-6 py-4">
                      Status
                    </th>

                    <th className="text-left px-6 py-4">
                      Action
                    </th>
                  </tr>

                </thead>

                <tbody>

                  {appointments.map((appointment) => (
                    <tr
                      key={appointment.id}
                      className="border-t hover:bg-slate-50"
                    >

                      <td className="px-6 py-4">
                        {appointment.id}
                      </td>

                      <td className="px-6 py-4 font-medium">
                        {appointment.service_name}
                      </td>

                      <td className="px-6 py-4">
                        {appointment.appointment_date}
                      </td>

                      <td className="px-6 py-4">
                        {appointment.start_time} -{" "}
                        {appointment.end_time}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            appointment.status === "BOOKED"
                              ? "bg-blue-100 text-blue-700"
                              : appointment.status === "COMPLETED"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {appointment.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <Link
                          to={`/appointments/${appointment.id}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
                        >
                          View
                        </Link>
                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}

export default Appointments;