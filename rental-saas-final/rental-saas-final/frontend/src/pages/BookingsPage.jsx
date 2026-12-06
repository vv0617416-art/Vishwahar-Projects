import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export default function BookingsPage() {
  const { token, user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [propertyId, setPropertyId] = useState("");
  const [msg, setMsg] = useState("");
  const [actionMsg, setActionMsg] = useState("");

  const loadBookings = async () => {
    try {
      const url = isAdmin ? "/bookings/" : "/bookings/me";
      const data = await apiFetch(url, { token });
      setBookings(data);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await apiFetch("/bookings/", {
        method: "POST",
        token,
        body: { property_id: parseInt(propertyId) },
      });
      setPropertyId("");
      setMsg("Booking requested successfully!");
      loadBookings();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const updateStatus = async (id, status) => {
    setActionMsg("");
    try {
      await apiFetch(`/bookings/${id}?status=${status}`, {
        method: "PUT",
        token,
      });
      setActionMsg(`Booking #${id} ${status} successfully!`);
      loadBookings();
    } catch (err) {
      setActionMsg(err.message);
    }
  };

  const badgeClass = (status) => {
    if (status === "approved") return "badge badge-green";
    if (status === "rejected") return "badge badge-red";
    return "badge badge-yellow";
  };

  return (
    <div>
      <div className="page-title">{isAdmin ? "All Bookings" : "My Bookings"}</div>
      <div className="page-sub">Track property booking requests</div>

      {/* Tenant — booking request form */}
      {!isAdmin && (
        <div className="card">
          <h3>Request a Booking</h3>
          {msg && (
            <div className={`msg ${msg.includes("success") ? "msg-success" : "msg-error"}`}>
              {msg}
            </div>
          )}
          <form onSubmit={handleBook}>
            <div className="form-row">
              <div className="form-group">
                <label>Property ID</label>
                <input
                  type="number"
                  value={propertyId}
                  onChange={(e) => setPropertyId(e.target.value)}
                  placeholder="Enter property ID"
                  required
                />
              </div>
            </div>
            <button className="btn btn-blue" type="submit">Request Booking</button>
          </form>
        </div>
      )}

      {/* Admin action feedback */}
      {isAdmin && actionMsg && (
        <div className={`msg ${actionMsg.includes("success") ? "msg-success" : "msg-error"}`}
          style={{ marginBottom: 12 }}>
          {actionMsg}
        </div>
      )}

      {loading ? (
        <div className="loading">Loading bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="empty">
          <span className="empty-icon">📋</span>
          No bookings yet.
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Property ID</th>
                {isAdmin && <th>User ID</th>}
                <th>Status</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>#{b.property_id}</td>
                  {isAdmin && <td>{b.user_id}</td>}
                  <td>
                    <span className={badgeClass(b.status)}>{b.status}</span>
                  </td>
                  {isAdmin && (
                    <td>
                      {/* pending-ல மட்டும் approve/reject காட்டும் */}
                      {b.status === "pending" ? (
                        <>
                          <button
                            className="btn btn-green btn-small"
                            onClick={() => updateStatus(b.id, "approved")}
                          >
                            Approve
                          </button>
                          <button
                            className="btn btn-red btn-small"
                            onClick={() => updateStatus(b.id, "rejected")}
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span style={{ fontSize: 13, color: "#888" }}>—</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
