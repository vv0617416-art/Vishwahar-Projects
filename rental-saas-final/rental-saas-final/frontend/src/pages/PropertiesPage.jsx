import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export default function PropertiesPage() {
  const { token, user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [price, setPrice] = useState("");
  const [msg, setMsg] = useState("");

  const loadProperties = async () => {
    try {
      const data = await apiFetch("/properties/", { token });
      setProperties(data);
    } catch (err) {
      setMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperties();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await apiFetch("/properties/", {
        method: "POST",
        token,
        body: { title, location, price: parseInt(price) },
      });
      setTitle(""); setLocation(""); setPrice("");
      setShowForm(false);
      loadProperties();
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <div>
      <div className="header-row">
        <div>
          <div className="page-title">Properties</div>
          <div className="page-sub">
            {isAdmin ? "Manage all properties" : "Browse available properties"}
          </div>
        </div>
        {isAdmin && (
          <button
            className="btn btn-blue"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancel" : "+ Add Property"}
          </button>
        )}
      </div>

      {/* Add Property Form */}
      {showForm && (
        <div className="card">
          <h3>Add New Property</h3>
          {msg && <div className="msg msg-error">{msg}</div>}
          <form onSubmit={handleCreate}>
            <div className="form-row">
              <div className="form-group">
                <label>Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 2BHK Apartment"
                  required
                />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Chennai"
                  required
                />
              </div>
              <div className="form-group">
                <label>Price per month (₹)</label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 15000"
                  required
                />
              </div>
            </div>
            <button className="btn btn-green" type="submit">Save Property</button>
          </form>
        </div>
      )}

      {/* Property List */}
      {loading ? (
        <div className="loading">Loading properties...</div>
      ) : properties.length === 0 ? (
        <div className="empty">
          <span className="empty-icon">🏘️</span>
          No properties found.
        </div>
      ) : (
        <div className="prop-grid">
          {properties.map((p) => (
            <div className="prop-card" key={p.id}>
              <div className="prop-card-img">🏠</div>
              <div className="prop-card-body">
                <h4>{p.title}</h4>
                <div className="prop-loc">📍 {p.location}</div>
                <div className="prop-price">₹{p.price.toLocaleString()} / month</div>
                <div className="prop-id">Property ID: {p.id}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
