import { useEffect, useState } from "react";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";

function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loadingTicket, setLoadingTicket] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, []);

  // ==============================
  // Fetch My Bookings
  // ==============================
  const fetchBookings = async () => {
    try {
      const response = await api.get("/bookings/");
      setBookings(response.data);
    } catch (error) {
      console.log("Bookings Error:", error);

      alert(
        error.response?.data?.detail ||
          error.message ||
          "Failed to load bookings"
      );
    }
  };

  // ==============================
  // Pay Now
  // ==============================
  const payNow = (booking) => {
    navigate("/payments", {
      state: {
        bookingId: booking.id,
      },
    });
  };

  // ==============================
  // Cancel Booking
  // ==============================
  const cancelBooking = async (id) => {
    if (!window.confirm("Cancel this booking?")) {
      return;
    }

    try {
      await api.patch(`/bookings/${id}/cancel`);

      alert("Booking Cancelled Successfully");

      fetchBookings();
    } catch (error) {
      console.log("Cancel Error:", error);

      alert(
        error.response?.data?.detail ||
          error.message ||
          "Cancellation failed"
      );
    }
  };

  // ==============================
  // Generate Ticket
  // ==============================
  const generateTicket = async (booking) => {
    try {
      setLoadingTicket(booking.id);

      // --------------------------------
      // Payment must be completed
      // --------------------------------
      if (booking.payment_status !== "paid") {
        alert("Please complete payment first.");
        return;
      }

      // --------------------------------
      // Get ticket types for this event
      // --------------------------------
      const response = await api.get(
        `/ticket-types/event/${booking.event_id}`
      );

      const eventTicketTypes = response.data;

      console.log(
        "Event Ticket Types:",
        eventTicketTypes
      );

      // --------------------------------
      // Check ticket types
      // --------------------------------
      if (!eventTicketTypes || eventTicketTypes.length === 0) {
        alert(
          "No ticket type found for this event."
        );
        return;
      }

      // --------------------------------
      // Find booking's ticket type
      // --------------------------------
      let selectedTicketType = null;

      if (booking.ticket_type_id) {
        selectedTicketType =
          eventTicketTypes.find(
            (ticket) =>
              ticket.id === booking.ticket_type_id
          );
      }

      // --------------------------------
      // Fallback to first ticket type
      // --------------------------------
      if (!selectedTicketType) {
        selectedTicketType =
          eventTicketTypes[0];
      }

      console.log(
        "Selected Ticket Type:",
        selectedTicketType
      );

      // --------------------------------
      // Create Ticket
      // --------------------------------
      const ticketResponse = await api.post(
        "/tickets/",
        {
          booking_id: booking.id,
          ticket_type_id:
            selectedTicketType.id,
        }
      );

      console.log(
        "Ticket Created:",
        ticketResponse.data
      );

      alert(
        "Ticket Generated Successfully!"
      );

      // --------------------------------
      // Go to Tickets page
      // --------------------------------
      navigate("/tickets");

    } catch (error) {
      console.log(
        "Generate Ticket Error:",
        error
      );

      console.log(
        "Backend Response:",
        error.response?.data
      );

      alert(
        error.response?.data?.detail ||
          JSON.stringify(
            error.response?.data
          ) ||
          error.message ||
          "Ticket generation failed"
      );
    } finally {
      setLoadingTicket(null);
    }
  };

  return (
    <div>
      <h1>My Bookings</h1>

      <br />

      <table
        border="1"
        cellPadding="10"
        cellSpacing="0"
      >
        <thead>
          <tr>
            <th>ID</th>
            <th>Event ID</th>
            <th>Ticket Type ID</th>
            <th>Total Amount</th>
            <th>Payment</th>
            <th>Status</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {bookings.length === 0 ? (
            <tr>
              <td colSpan="8">
                No Bookings Found
              </td>
            </tr>
          ) : (
            bookings.map((booking) => (
              <tr key={booking.id}>

                {/* Booking ID */}
                <td>
                  {booking.id}
                </td>

                {/* Event ID */}
                <td>
                  {booking.event_id}
                </td>

                {/* Ticket Type ID */}
                <td>
                  {booking.ticket_type_id || "-"}
                </td>

                {/* Amount */}
                <td>
                  ₹{booking.total_amount}
                </td>

                {/* Payment Status */}
                <td>
                  {booking.payment_status}
                </td>

                {/* Booking Status */}
                <td>
                  {booking.booking_status}
                </td>

                {/* Created At */}
                <td>
                  {booking.created_at}
                </td>

                {/* Actions */}
                <td>

                  {/* ==========================
                      Pending Payment
                  ========================== */}
                  {booking.payment_status ===
                    "pending" && (
                    <button
                      onClick={() =>
                        payNow(booking)
                      }
                    >
                      Pay Now
                    </button>
                  )}

                  {/* ==========================
                      Paid Booking
                  ========================== */}
                  {booking.payment_status ===
                    "paid" &&
                    booking.booking_status !==
                      "cancelled" && (
                      <button
                        onClick={() =>
                          generateTicket(
                            booking
                          )
                        }
                        disabled={
                          loadingTicket ===
                          booking.id
                        }
                        style={{
                          marginLeft: "10px",
                        }}
                      >
                        {loadingTicket ===
                        booking.id
                          ? "Generating..."
                          : "Generate Ticket"}
                      </button>
                    )}

                  {/* ==========================
                      Cancel Booking
                  ========================== */}
                  {booking.booking_status !==
                    "cancelled" && (
                    <button
                      style={{
                        marginLeft: "10px",
                      }}
                      onClick={() =>
                        cancelBooking(
                          booking.id
                        )
                      }
                    >
                      Cancel
                    </button>
                  )}

                  {/* ==========================
                      Cancelled
                  ========================== */}
                  {booking.booking_status ===
                    "cancelled" && (
                    <span
                      style={{
                        marginLeft: "10px",
                      }}
                    >
                      Cancelled
                    </span>
                  )}

                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Bookings;