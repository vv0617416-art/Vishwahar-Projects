import { useEffect, useState } from "react";
import api from "../../services/api";

function Events() {
  const [events, setEvents] = useState([]);
  const [ticketTypes, setTicketTypes] = useState({});

  useEffect(() => {
    fetchEvents();
  }, []);

  // ==========================================
  // GET EVENTS
  // ==========================================

  const fetchEvents = async () => {
    try {
      const response = await api.get("/events/");
      setEvents(response.data);
    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.detail ||
          error.message
      );
    }
  };

  // ==========================================
  // GET TICKET TYPES FOR CUSTOMER
  // ==========================================

  const fetchTicketTypes = async (eventId) => {
    try {
      const response = await api.get(
        "/ticket-types/customer"
      );

      const filteredTypes = response.data.filter(
        (ticket) => ticket.event_id === eventId
      );

      setTicketTypes((prev) => ({
        ...prev,
        [eventId]: filteredTypes,
      }));
    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.detail ||
          error.message
      );
    }
  };

  // ==========================================
  // BOOK EVENT
  // ==========================================

  const bookEvent = async (event) => {
    try {
      let eventTicketTypes = ticketTypes[event.id];

      // Ticket types not loaded yet
      if (!eventTicketTypes) {
        const response = await api.get(
          "/ticket-types/customer"
        );

        eventTicketTypes = response.data.filter(
          (ticket) => ticket.event_id === event.id
        );

        setTicketTypes((prev) => ({
          ...prev,
          [event.id]: eventTicketTypes,
        }));
      }

      // No ticket type
      if (eventTicketTypes.length === 0) {
        alert(
          "No ticket type available for this event."
        );
        return;
      }

      // First available ticket type
      const selectedTicket = eventTicketTypes[0];

      // Create booking
      const response = await api.post(
        "/bookings/",
        {
          event_id: event.id,
          ticket_type_id: selectedTicket.id,
          total_amount: Number(
            selectedTicket.price
          ),
        }
      );

      console.log(
        "Booking created:",
        response.data
      );

      alert(
        `Booking Created Successfully\n\nTicket: ${selectedTicket.name}\nAmount: ₹${selectedTicket.price}`
      );
    } catch (error) {
      console.log(error);

      if (error.response) {
        console.log(
          "Backend error:",
          error.response.data
        );

        alert(
          error.response.data?.detail ||
            JSON.stringify(
              error.response.data
            )
        );
      } else {
        alert(error.message);
      }
    }
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div>
      <h2>Available Events</h2>

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>Banner</th>
            <th>Title</th>
            <th>Venue</th>
            <th>Date</th>
            <th>Capacity</th>
            <th>Status</th>
            <th>Ticket Type</th>
            <th>Price</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {events.length === 0 ? (
            <tr>
              <td colSpan="9">
                No Events Found
              </td>
            </tr>
          ) : (
            events.map((event) => {
              const eventTickets =
                ticketTypes[event.id] || [];

              return (
                <tr key={event.id}>
                  {/* Banner */}
                  <td>
                    {event.banner_image ? (
                      <img
                        src={event.banner_image}
                        alt={event.title}
                        width="120"
                        height="70"
                      />
                    ) : (
                      "No Image"
                    )}
                  </td>

                  {/* Event Details */}
                  <td>{event.title}</td>

                  <td>{event.venue}</td>

                  <td>{event.event_date}</td>

                  <td>{event.capacity}</td>

                  <td>{event.status}</td>

                  {/* Ticket Type */}
                  <td>
                    {eventTickets.length > 0 ? (
                      eventTickets.map(
                        (ticket) => (
                          <div key={ticket.id}>
                            {ticket.name}
                          </div>
                        )
                      )
                    ) : (
                      <button
                        onClick={() =>
                          fetchTicketTypes(
                            event.id
                          )
                        }
                      >
                        Load Tickets
                      </button>
                    )}
                  </td>

                  {/* Price */}
                  <td>
                    {eventTickets.length > 0
                      ? eventTickets.map(
                          (ticket) => (
                            <div key={ticket.id}>
                              ₹{ticket.price}
                            </div>
                          )
                        )
                      : "-"}
                  </td>

                  {/* Book */}
                  <td>
                    <button
                      onClick={() =>
                        bookEvent(event)
                      }
                    >
                      Book Now
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Events;