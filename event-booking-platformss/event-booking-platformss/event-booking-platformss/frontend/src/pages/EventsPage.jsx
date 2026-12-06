import { useEffect, useState } from "react";
import API from "../services/api";

function EventsPage() {

  const [events, setEvents] = useState([]);

  const fetchEvents = async () => {

    try {

      const response = await API.get("/events/");

      setEvents(response.data);

    } catch (error) {

      console.log(error);
    }
  };

  useEffect(() => {

    fetchEvents();

  }, []);

  return (
    <div className="container">

      <h1>Events</h1>

      <div className="event-grid">

        {events.map((event) => (

          <div className="event-card" key={event.id}>

            <img
              src={event.image}
              alt={event.title}
            />

            <h2>{event.title}</h2>

            <p>{event.description}</p>

            <p>
              📍 {event.location}
            </p>

            <p>
              🎫 Available:
              {event.available_tickets}
            </p>

            <p>
              💰 ₹{event.ticket_price}
            </p>

            <button>
              Book Now
            </button>

          </div>
        ))}

      </div>
    </div>
  );
}

export default EventsPage;