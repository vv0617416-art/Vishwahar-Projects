import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./Appointments.css";

function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [vehicleId, setVehicleId] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [status, setStatus] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const role = localStorage.getItem("role");
  const userId = localStorage.getItem("user_id");

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await api.get("/appointments/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setAppointments(response.data);
    } catch (error) {
      console.log(error);
      toast.error("Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  const createAppointment = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await api.post(
        "/appointments/",
        {
          vehicle_id: Number(vehicleId),
          customer_id:
            role === "customer"
              ? Number(userId)
              : Number(customerId),
          appointment_date: appointmentDate,
          service_type: serviceType,
          status: role === "customer" ? "Pending" : status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Appointment created successfully");

      resetForm();
      fetchAppointments();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to create appointment"
      );
    }
  };

  const editAppointment = (appointment) => {
    setEditingId(appointment.id);
    setVehicleId(appointment.vehicle_id);
    setCustomerId(appointment.customer_id);
    setAppointmentDate(
      appointment.appointment_date?.slice(0, 16) || ""
    );
    setServiceType(appointment.service_type);
    setStatus(appointment.status);

    setIsEditing(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const updateAppointment = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await api.put(
        `/appointments/${editingId}`,
        {
          vehicle_id: Number(vehicleId),
          customer_id:
            role === "customer"
              ? Number(userId)
              : Number(customerId),
          appointment_date: appointmentDate,
          service_type: serviceType,
          status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Appointment updated successfully");

      resetForm();
      fetchAppointments();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to update appointment"
      );
    }
  };

  const deleteAppointment = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this appointment?"
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await api.delete(`/appointments/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Appointment deleted successfully");

      fetchAppointments();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to delete appointment"
      );
    }
  };

  const resetForm = () => {
    setVehicleId("");
    setCustomerId("");
    setAppointmentDate("");
    setServiceType("");
    setStatus("");
    setEditingId(null);
    setIsEditing(false);
  };

  const filteredAppointments = appointments.filter(
    (appointment) =>
      appointment.service_type
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      appointment.status
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <h2 className="loading">
        Loading Appointments...
      </h2>
    );
  }
    return (
    <>
      <Navbar />

      <div className="appointments-layout">
        <Sidebar />

        <div className="appointments-content">
          <h2 className="page-title">Appointment Management</h2>

          <div className="form-card">
            <form
              onSubmit={isEditing ? updateAppointment : createAppointment}
              className="appointment-form"
            >
              <input
                type="number"
                placeholder="Vehicle ID"
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                required
              />

              {role !== "customer" && (
                <input
                  type="number"
                  placeholder="Customer ID"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  required
                />
              )}

              <input
                type="datetime-local"
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                required
              />

              <input
                type="text"
                placeholder="Service Type"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                required
              />

              {role !== "customer" && (
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  required
                >
                  <option value="">Select Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              )}

              <div className="button-group">
                <button
                  type="submit"
                  className="save-btn"
                >
                  {isEditing
                    ? "Update Appointment"
                    : "Add Appointment"}
                </button>

                {isEditing && (
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="table-card">
            <div className="table-header">
              <h3>Appointments</h3>

              <input
                type="text"
                placeholder="Search..."
                className="search-box"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <table className="appointments-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Vehicle ID</th>
                  {role !== "customer" && <th>Customer ID</th>}
                  <th>Appointment Date</th>
                  <th>Service Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="no-data">
                      No Appointments Found
                    </td>
                  </tr>
                ) : (
                  filteredAppointments.map((appointment) => (
                    <tr key={appointment.id}>
                      <td>{appointment.id}</td>
                      <td>{appointment.vehicle_id}</td>
                      {role !== "customer" && (
                        <td>{appointment.customer_id}</td>
                      )}
                      <td>{appointment.appointment_date}</td>
                      <td>{appointment.service_type}</td>
                      <td>{appointment.status}</td>

                      <td>
                        {role !== "customer" && (
                          <button
                            className="edit-btn"
                            onClick={() =>
                              editAppointment(appointment)
                            }
                          >
                            Edit
                          </button>
                        )}

                        {role !== "customer" && (
                          <button
                            className="delete-btn"
                            onClick={() =>
                              deleteAppointment(appointment.id)
                            }
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

export default Appointments;