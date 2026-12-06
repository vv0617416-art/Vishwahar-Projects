import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export default function LeasesPage() {
  const { token, user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    property_id: "",
    start_date: "",
    end_date: "",
    monthly_rent: "",
  });

  const loadLeases = async () => {
    try {
      const url = isAdmin ? "/leases/" : "/leases/me";
      const data = await apiFetch(url, { token });
      setLeases(data);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeases();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await apiFetch("/leases/", {
        method: "POST",
        token,
        body: {
          property_id: parseInt(form.property_id),
          start_date: form.start_date,
          end_date: form.end_date,
          monthly_rent: parseInt(form.monthly_rent),
        },
      });
      setForm({ property_id: "", start_date: "", end_date: "", monthly_rent: "" });
      setShowForm(false);
      loadLeases();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const endLease = async (id) => {
    try {
      await apiFetch(`/leases/${id}/end`, { method: "PUT", token });
      loadLeases();
    } catch (err) {
      setMsg(err.message);
    }
  };

  const badgeClass = (status) => {
    if (status === "active") return "badge badge-green";
    if (status === "ended") return "badge badge-red";
    return "badge badge-yellow";
  };

  return (
    <div>
      <div className="header-row">
        <div>
          <div className="page-title">{isAdmin ? "All Leases" : "My Leases"}</div>
          <div className="page-sub">Manage lease agreements</div>
        </div>
        {!isAdmin && (
          <button
            className="btn btn-blue"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancel" : "+ New Lease"}
          </button>
        )}
      </div>

      {showForm && (
        <div className="card">
          <h3>Create Lease</h3>
          {msg && <div className="msg msg-error">{msg}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-row">
              <div className="form-group">
                <label>Property ID</label>
                <input
                  type="number"
                  value={form.property_id}
                  onChange={(e) => setForm({ ...form, property_id: e.target.value })}
                  placeholder="Property ID"
                  required
                />
              </div>
              <div className="form-group">
                <label>Monthly Rent (₹)</label>
                <input
                  type="number"
                  value={form.monthly_rent}
                  onChange={(e) => setForm({ ...form, monthly_rent: e.target.value })}
                  placeholder="e.g. 15000"
                  required
                />
              </div>
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={form.start_date}
                  onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={form.end_date}
                  onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                  required
                />
              </div>
            </div>
            <button className="btn btn-green" type="submit">Create Lease</button>
          </form>
        </div>
      )}

      {msg && !showForm && <div className="msg msg-error" style={{ marginBottom: 12 }}>{msg}</div>}

      {loading ? (
        <div className="loading">Loading leases...</div>
      ) : leases.length === 0 ? (
        <div className="empty">
          <span className="empty-icon">📝</span>
          No leases found.
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Property ID</th>
                {isAdmin && <th>Tenant ID</th>}
                <th>Start Date</th>
                <th>End Date</th>
                <th>Rent / Month</th>
                <th>Status</th>
                {isAdmin && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {leases.map((l) => (
                <tr key={l.id}>
                  <td>{l.id}</td>
                  <td>#{l.property_id}</td>
                  {isAdmin && <td>#{l.tenant_id}</td>}
                  <td>{l.start_date}</td>
                  <td>{l.end_date}</td>
                  <td>₹{l.monthly_rent.toLocaleString()}</td>
                  <td>
                    <span className={badgeClass(l.status)}>{l.status}</span>
                  </td>
                  {isAdmin && (
                    <td>
                      {l.status === "active" && (
                        <button
                          className="btn btn-red btn-small"
                          onClick={() => endLease(l.id)}
                        >
                          End Lease
                        </button>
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
