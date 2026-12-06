import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "./WorkOrders.css";

function WorkOrders() {
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [appointmentId, setAppointmentId] = useState("");
  const [mechanicId, setMechanicId] = useState("");
  const [estimatedCost, setEstimatedCost] = useState("");
  const [actualCost, setActualCost] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [mechanics, setMechanics] = useState([]);

  const role = localStorage.getItem("role");

  useEffect(() => {
    fetchWorkOrders();
    fetchMechanics();
  }, []);

  const fetchWorkOrders = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const endpoint =
        role === "mechanic"
          ? "/work-orders/my-work-orders"
          : "/work-orders/";

      const response = await api.get(endpoint, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setWorkOrders(response.data);
    } catch (error) {
      console.log(error);
      toast.error("Failed to load work orders");
    } finally {
      setLoading(false);
    }
  };

  const fetchMechanics = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await api.get("/mechanics/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMechanics(response.data);
    } catch (error) {
      console.log(error);
      toast.error("Failed to load mechanics");
    }
  };

  const createWorkOrder = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await api.post(
        "/work-orders/",
        {
          appointment_id: Number(appointmentId),
          mechanic_id: Number(mechanicId),
          estimated_cost: Number(estimatedCost),
          actual_cost: Number(actualCost),
          notes,
          status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Work Order created successfully");

      resetForm();
      fetchWorkOrders();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to create work order"
      );
    }
  };

  const editWorkOrder = (workOrder) => {
    setEditingId(workOrder.id);
    setAppointmentId(workOrder.appointment_id);
    setMechanicId(workOrder.mechanic_id);
    setEstimatedCost(workOrder.estimated_cost);
    setActualCost(workOrder.actual_cost);
    setNotes(workOrder.notes || "");
    setStatus(workOrder.status);

    setIsEditing(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const updateWorkOrder = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const payload =
        role === "mechanic"
          ? {
              actual_cost: Number(actualCost),
              notes,
              status,
            }
          : {
              appointment_id: Number(appointmentId),
              mechanic_id: Number(mechanicId),
              estimated_cost: Number(estimatedCost),
              actual_cost: Number(actualCost),
              notes,
              status,
            };

      await api.put(`/work-orders/${editingId}`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Work Order updated successfully");

      resetForm();
      fetchWorkOrders();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to update work order"
      );
    }
  };

  const deleteWorkOrder = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this work order?"
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await api.delete(`/work-orders/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      toast.success("Work Order deleted successfully");

      fetchWorkOrders();
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to delete work order"
      );
    }
  };

  const resetForm = () => {
    setAppointmentId("");
    setMechanicId("");
    setEstimatedCost("");
    setActualCost("");
    setNotes("");
    setStatus("");
    setEditingId(null);
    setIsEditing(false);
  };

  const filteredWorkOrders = workOrders.filter(
    (workOrder) =>
      workOrder.status
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (workOrder.notes || "")
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <h2 className="loading">
        Loading Work Orders...
      </h2>
    );
  }

  return (
    <>
      <Navbar />

      <div className="workorders-layout">
        <Sidebar />

        <div className="workorders-content">
          <h2 className="page-title">Work Order Management</h2>

          <div className="form-card">
            <form
              onSubmit={isEditing ? updateWorkOrder : createWorkOrder}
              className="workorder-form"
            >
              {role !== "mechanic" && (
                <input
                  type="number"
                  placeholder="Appointment ID"
                  value={appointmentId}
                  onChange={(e) => setAppointmentId(e.target.value)}
                  required
                />
              )}

              {role !== "mechanic" && (
                <select
                  value={mechanicId}
                  onChange={(e) => setMechanicId(e.target.value)}
                  required
                >
                  <option value="">Select Mechanic</option>

                  {mechanics.map((mechanic) => (
                    <option
                      key={mechanic.id}
                      value={mechanic.id}
                    >
                      {mechanic.full_name}
                    </option>
                  ))}
                </select>
              )}

              {role !== "mechanic" && (
                <input
                  type="number"
                  placeholder="Estimated Cost"
                  value={estimatedCost}
                  onChange={(e) => setEstimatedCost(e.target.value)}
                  required
                />
              )}

              <input
                type="number"
                placeholder="Actual Cost"
                value={actualCost}
                onChange={(e) => setActualCost(e.target.value)}
                required
              />

              <textarea
                placeholder="Notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="3"
              />

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                required
              >
                {role === "mechanic" ? (
                  <>
                    <option value="">Select Status</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </>
                ) : (
                  <>
                    <option value="">Select Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </>
                )}
              </select>

              <div className="button-group">
                {role !== "mechanic" && (
                  <button
                    type="submit"
                    className="save-btn"
                  >
                    {isEditing
                      ? "Update Work Order"
                      : "Add Work Order"}
                  </button>
                )}

                {role === "mechanic" && isEditing && (
                  <button
                    type="submit"
                    className="save-btn"
                  >
                    Update Status
                  </button>
                )}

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
              <h3>Work Orders</h3>

              <input
                type="text"
                placeholder="Search..."
                className="search-box"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <table className="workorders-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Appointment ID</th>
                  <th>Mechanic ID</th>
                  {role !== "mechanic" && <th>Estimated Cost</th>}
                  <th>Actual Cost</th>
                  <th>Notes</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredWorkOrders.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="no-data">
                      No Work Orders Found
                    </td>
                  </tr>
                ) : (
                  filteredWorkOrders.map((workOrder) => (
                    <tr key={workOrder.id}>
                      <td>{workOrder.id}</td>
                      <td>{workOrder.appointment_id}</td>
                      <td>{workOrder.mechanic_id}</td>
                      {role !== "mechanic" && (
                        <td>{workOrder.estimated_cost}</td>
                      )}
                      <td>{workOrder.actual_cost}</td>
                      <td>{workOrder.notes}</td>
                      <td>{workOrder.status}</td>

                      <td>
                        <button
                          className="edit-btn"
                          onClick={() =>
                            editWorkOrder(workOrder)
                          }
                        >
                          Edit
                        </button>

                        {role !== "mechanic" && (
                          <button
                            className="delete-btn"
                            onClick={() =>
                              deleteWorkOrder(workOrder.id)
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

export default WorkOrders;