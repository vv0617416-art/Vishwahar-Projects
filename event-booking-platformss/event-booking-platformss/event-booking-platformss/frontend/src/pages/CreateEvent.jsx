import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const fields = [
  {
    name: "title",
    label: "Event Title",
    type: "text",
    placeholder: "e.g. A.R. Rahman Live Concert",
    full: true
  },

  {
    name: "description",
    label: "Description",
    type: "textarea",
    placeholder: "Describe your event…",
    full: true
  },

  {
    name: "location",
    label: "Location",
    type: "text",
    placeholder: "City, Venue"
  },

  {
    name: "image",
    label: "Image URL",
    type: "text",
    placeholder: "https://…"
  },

  {
    name: "event_date",
    label: "Event Date & Time",
    type: "datetime-local"
  },

  {
    name: "total_tickets",
    label: "Total Tickets",
    type: "number",
    placeholder: "e.g. 500"
  },

  {
    name: "available_tickets",
    label: "Available Tickets",
    type: "number",
    placeholder: "e.g. 500"
  },

  {
    name: "ticket_price",
    label: "Ticket Price (₹)",
    type: "number",
    placeholder: "e.g. 999"
  },
];

export default function CreateEvent() {

  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    image: "",
    event_date: "",
    total_tickets: "",
    available_tickets: "",
    ticket_price: "",
  });

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");

    setLoading(true);

    try {

      const token = localStorage.getItem("token");

      await axios.post(
        "http://127.0.0.1:8000/events/",
        {
          title: form.title,
          description: form.description,
          location: form.location,
          image: form.image,
          event_date: form.event_date,
          total_tickets: Number(form.total_tickets),
          ticket_price: Number(form.ticket_price),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Event created successfully");

      navigate("/admin/events");

    } catch (err) {

      console.log(err);

      setError(
        err.response?.data?.detail ||
        "Failed to create event"
      );

    } finally {

      setLoading(false);
    }
  };

  return (

    <div className="page-sm">

      <Link to="/admin">

        <button
          className="btn btn-secondary btn-sm"
          style={{
            marginBottom: "24px"
          }}
        >
          ← Dashboard
        </button>

      </Link>

      <div
        className="card fade-up"
        style={{
          padding: "40px"
        }}
      >

        <h1
          style={{
            fontFamily: "var(--font-head)",
            fontSize: "26px",
            fontWeight: "800",
            marginBottom: "8px"
          }}
        >
          Create Event
        </h1>

        <p
          style={{
            color: "var(--text-muted)",
            fontSize: "14px",
            marginBottom: "28px"
          }}
        >
          Fill in the details to publish a new event
        </p>

        {error && (

          <div
            style={{
              background:
                "rgba(249,95,118,0.1)",
              border:
                "1px solid rgba(249,95,118,0.25)",
              borderRadius: "8px",
              padding: "12px 16px",
              marginBottom: "20px",
              color: "var(--red)",
              fontSize: "14px"
            }}
          >
            {error}
          </div>

        )}

        <form onSubmit={handleSubmit}>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "1fr 1fr",
              gap: "0 20px"
            }}
          >

            {fields.map(
              ({
                name,
                label,
                type,
                placeholder,
                full
              }) => (

                <div
                  key={name}
                  className="input-group"
                  style={
                    full
                      ? {
                          gridColumn:
                            "1 / -1"
                        }
                      : {}
                  }
                >

                  <label className="input-label">
                    {label}
                  </label>

                  {type === "textarea" ? (

                    <textarea
                      className="input"
                      name={name}
                      placeholder={placeholder}
                      value={form[name]}
                      onChange={handleChange}
                      required
                      style={{
                        minHeight: "100px",
                        resize: "vertical"
                      }}
                    />

                  ) : (

                    <input
                      className="input"
                      type={type}
                      name={name}
                      placeholder={placeholder}
                      value={form[name]}
                      onChange={handleChange}
                      required={name !== "image"}
                    />

                  )}

                </div>
              )
            )}

          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg"
            style={{
              width: "100%",
              justifyContent: "center",
              marginTop: "8px"
            }}
          >

            {loading
              ? "Creating…"
              : "✨ Create Event"}

          </button>

        </form>

      </div>

    </div>
  );
}