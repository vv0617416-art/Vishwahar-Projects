import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import CreateAppointmentModal from "../components/CreateAppointmentModal";

function Appointments() {

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);

  const fetchAppointments = async () => {

    try {

      setLoading(true);

      const res = await api.get("/appointments");

      setAppointments(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load appointments"
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleEdit = (appointment) => {
    setEditingAppointment(appointment);
    setShowCreateModal(true);
  };

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this appointment?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`/appointments/${id}`);

      toast.success(
        "Appointment deleted successfully"
      );

      fetchAppointments();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to delete appointment"
      );

    }

  };

  const handleClose = () => {
    setEditingAppointment(null);
    setShowCreateModal(false);
  };

  const filteredAppointments = appointments.filter(
    (appointment) =>
      String(appointment.patient_id)
        .includes(search) ||
      String(appointment.doctor_id)
        .includes(search) ||
      appointment.status
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >

        <h2>Appointments</h2>

        <button
          onClick={() => {
            setEditingAppointment(null);
            setShowCreateModal(true);
          }}
          style={{
            padding: "10px 18px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          + Add Appointment
        </button>

      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "20px",
        }}
      >

        <input
          type="text"
          placeholder="Search appointment..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          style={{
            width: "300px",
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "8px",
          }}
        />

        <button
          onClick={fetchAppointments}
          style={{
            background: "#16a34a",
            color: "#fff",
            border: "none",
            padding: "10px 18px",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Refresh
        </button>

      </div>

      <table
        border="1"
        cellPadding="10"
        width="100%"
        style={{
          borderCollapse: "collapse",
          background: "#fff",
        }}
      >

        <thead>

          <tr>

            <th>#</th>
            <th>Patient ID</th>
            <th>Doctor ID</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
            <th>Actions</th>

          </tr>

        </thead>

        <tbody>

          {loading ? (

            <tr>
              <td
                colSpan="7"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                Loading...
              </td>
            </tr>

          ) : filteredAppointments.length > 0 ? (

            filteredAppointments.map((appointment, index) => (

              <tr key={appointment.id}>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {index + 1}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {appointment.patient_id}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {appointment.doctor_id}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {appointment.appointment_date}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {appointment.appointment_time}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  <span
                    style={{
                      padding: "5px 10px",
                      borderRadius: "20px",
                      color: "#fff",
                      background:
                        appointment.status === "Scheduled"
                          ? "#2563eb"
                          : appointment.status === "Completed"
                          ? "#16a34a"
                          : appointment.status === "Cancelled"
                          ? "#dc2626"
                          : "#6b7280",
                    }}
                  >
                    {appointment.status}
                  </span>
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >

                  <button
                    onClick={() =>
                      handleEdit(appointment)
                    }
                    style={{
                      background: "orange",
                      color: "#fff",
                      border: "none",
                      padding: "6px 12px",
                      marginRight: "10px",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      handleDelete(appointment.id)
                    }
                    style={{
                      background: "red",
                      color: "#fff",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>

                </td>

              </tr>

            ))

          ) : (

            <tr>

              <td
                colSpan="7"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                No appointments found
              </td>

            </tr>

          )}

        </tbody>

      </table>

      <CreateAppointmentModal
        show={showCreateModal}
        onClose={handleClose}
        fetchAppointments={fetchAppointments}
        editingAppointment={editingAppointment}
      />

    </div>
  );
}

export default Appointments;