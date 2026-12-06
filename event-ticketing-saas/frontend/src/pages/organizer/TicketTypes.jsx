import { useEffect, useState } from "react";
import api from "../../services/api";

function TicketTypes() {
  const [ticketTypes, setTicketTypes] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    event_id: "",
    name: "",
    price: "",
    quantity: "",
  });

  useEffect(() => {
    fetchTicketTypes();
  }, []);

  const fetchTicketTypes = async () => {
    try {
      const res = await api.get("/ticket-types/");
      setTicketTypes(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const saveTicketType = async (e) => {
    e.preventDefault();

    try {
      const data = {
        event_id: Number(formData.event_id),
        name: formData.name,
        price: Number(formData.price),
        quantity: Number(formData.quantity),
      };

      if (editingId) {
        await api.put(`/ticket-types/${editingId}`, data);
        alert("Ticket Type Updated Successfully");
      } else {
        await api.post("/ticket-types/", data);
        alert("Ticket Type Created Successfully");
      }

      resetForm();
      fetchTicketTypes();
    } catch (err) {
      console.log(err);
      console.log(err.response);

      alert(
        err.response?.data?.detail ||
          "Ticket Type operation failed"
      );
    }
  };

  const editTicketType = (ticket) => {
    setEditingId(ticket.id);

    setFormData({
      event_id: ticket.event_id,
      name: ticket.name,
      price: ticket.price,
      quantity: ticket.quantity,
    });
  };

  const deleteTicketType = async (id) => {
    if (!window.confirm("Delete this ticket type?")) {
      return;
    }

    try {
      await api.delete(`/ticket-types/${id}`);

      alert("Ticket Type Deleted Successfully");

      fetchTicketTypes();
    } catch (err) {
      console.log(err);
      console.log(err.response);

      alert(
        err.response?.data?.detail ||
          "Delete Failed"
      );
    }
  };

  const resetForm = () => {
    setFormData({
      event_id: "",
      name: "",
      price: "",
      quantity: "",
    });

    setEditingId(null);
  };

  return (
    <div>
      <h1>Ticket Types</h1>

      <form onSubmit={saveTicketType}>
        <input
          type="number"
          name="event_id"
          placeholder="Event ID"
          value={formData.event_id}
          onChange={handleChange}
          required
        />

        <br />
        <br />

        <input
          type="text"
          name="name"
          placeholder="Ticket Name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <br />
        <br />

        <input
          type="number"
          name="price"
          placeholder="Price"
          value={formData.price}
          onChange={handleChange}
          min="0"
          required
        />

        <br />
        <br />

        <input
          type="number"
          name="quantity"
          placeholder="Quantity"
          value={formData.quantity}
          onChange={handleChange}
          min="1"
          required
        />

        <br />
        <br />

        <button type="submit">
          {editingId
            ? "Update Ticket Type"
            : "Create Ticket Type"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={resetForm}
            style={{ marginLeft: "10px" }}
          >
            Cancel
          </button>
        )}
      </form>

      <hr />

      <h2>Ticket Type List</h2>

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>Event ID</th>
            <th>Name</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {ticketTypes.length === 0 ? (
            <tr>
              <td colSpan="6">
                No Ticket Types Found
              </td>
            </tr>
          ) : (
            ticketTypes.map((ticket) => (
              <tr key={ticket.id}>
                <td>{ticket.id}</td>

                <td>{ticket.event_id}</td>

                <td>{ticket.name}</td>

                <td>₹{ticket.price}</td>

                <td>{ticket.quantity}</td>

                <td>
                  <button
                    onClick={() =>
                      editTicketType(ticket)
                    }
                  >
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      deleteTicketType(ticket.id)
                    }
                    style={{
                      marginLeft: "10px",
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default TicketTypes;