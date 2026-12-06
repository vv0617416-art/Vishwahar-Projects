import { useState } from "react";
import api from "../../services/api";

function ScanTicket() {
  const [ticketId, setTicketId] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const scanTicket = async (e) => {
    e.preventDefault();

    setResult(null);
    setError("");

    if (!ticketId) {
      setError("Please enter Ticket ID");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post(
        "/tickets/scan",
        {
          ticket_id: Number(ticketId),
        }
      );

      console.log("Scan Response:", response.data);

      setResult(response.data);

      setTicketId("");
    } catch (error) {
      console.log("Scan Error:", error);
      console.log(
        "Backend Error:",
        error.response?.data
      );

      setError(
        error.response?.data?.detail ||
          error.message ||
          "Ticket scan failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>Scan Ticket</h1>

      <p>
        Enter the customer's Ticket ID to
        validate the ticket.
      </p>

      <form onSubmit={scanTicket}>
        <input
          type="number"
          placeholder="Enter Ticket ID"
          value={ticketId}
          onChange={(e) =>
            setTicketId(e.target.value)
          }
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            marginLeft: "10px",
          }}
        >
          {loading ? "Scanning..." : "Scan Ticket"}
        </button>
      </form>

      <br />

      {/* Success */}
      {result && (
        <div
          style={{
            border: "1px solid green",
            padding: "15px",
            width: "350px",
          }}
        >
          <h2>✅ Entry Allowed</h2>

          <p>
            <strong>Message:</strong>{" "}
            {result.message}
          </p>

          <p>
            <strong>Ticket ID:</strong>{" "}
            {result.ticket_id}
          </p>

          <p>
            <strong>Booking ID:</strong>{" "}
            {result.booking_id}
          </p>

          <p>
            <strong>Event ID:</strong>{" "}
            {result.event_id}
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          style={{
            border: "1px solid red",
            padding: "15px",
            width: "350px",
          }}
        >
          <h2>❌ Access Denied</h2>

          <p>{error}</p>
        </div>
      )}
    </div>
  );
}

export default ScanTicket;