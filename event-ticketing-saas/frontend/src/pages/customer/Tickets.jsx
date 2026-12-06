import { useEffect, useState } from "react";
import api from "../../services/api";

function Tickets() {
  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const response = await api.get("/tickets/");
      setTickets(response.data);
    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.detail ||
        "Unable to load tickets"
      );
    }
  };

  const getFileUrl = (path) => {
    if (!path) return null;

    const filename = path.replace(/\\/g, "/").split("/").pop();

    return `http://127.0.0.1:8000/${path
      .replace(/\\/g, "/")
      .replace(/^.*?(qr_codes|pdf_tickets)/, "$1")}`;
  };

  return (
    <div>
      <h2>My Tickets</h2>

      {tickets.length === 0 ? (
        <p>No tickets found.</p>
      ) : (
        tickets.map((ticket) => {
          const qrUrl = ticket.qr_code
            ? getFileUrl(ticket.qr_code)
            : null;

          const pdfUrl = ticket.ticket_pdf
            ? getFileUrl(ticket.ticket_pdf)
            : null;

          return (
            <div
              key={ticket.id}
              style={{
                border: "1px solid #ccc",
                padding: "20px",
                marginBottom: "20px",
                maxWidth: "500px",
              }}
            >
              <h3>
                Ticket #{ticket.id}
              </h3>

              <p>
                <strong>Booking ID:</strong>{" "}
                {ticket.booking_id}
              </p>

              <p>
                <strong>Ticket Type:</strong>{" "}
                {ticket.ticket_type_id}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {ticket.is_used ? "Used" : "Active"}
              </p>

              {qrUrl && (
                <div>
                  <p>
                    <strong>QR Code:</strong>
                  </p>

                  <img
                    src={qrUrl}
                    alt="Ticket QR Code"
                    width="200"
                    height="200"
                  />
                </div>
              )}

              <br />

              {pdfUrl && (
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <button>
                    View / Download PDF
                  </button>
                </a>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

export default Tickets;