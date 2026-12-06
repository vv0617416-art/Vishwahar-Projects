import { useEffect, useState } from "react";
import api from "../../services/api";

function EventStaff() {
  const [staffList, setStaffList] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    organization_id: "",
    event_id: "",
    user_id: "",
    designation: "",
  });

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const res = await api.get("/event-staff/");
      setStaffList(res.data);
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

  const saveStaff = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await api.put(`/event-staff/${editingId}`, formData);
        alert("Staff Updated Successfully");
      } else {
        await api.post("/event-staff/", formData);
        alert("Staff Created Successfully");
      }

      setEditingId(null);

      setFormData({
        organization_id: "",
        event_id: "",
        user_id: "",
        designation: "",
      });

      fetchStaff();
    } catch (err) {
      console.log(err);
      alert("Operation Failed");
    }
  };

  const editStaff = (staff) => {
    setEditingId(staff.id);

    setFormData({
      organization_id: staff.organization_id,
      event_id: staff.event_id,
      user_id: staff.user_id,
      designation: staff.designation,
    });
  };

  const deleteStaff = async (id) => {
    if (!window.confirm("Delete this staff?")) return;

    try {
      await api.delete(`/event-staff/${id}`);
      alert("Staff Deleted Successfully");
      fetchStaff();
    } catch (err) {
      console.log(err);
      alert("Delete Failed");
    }
  };

  return (
    <div>
      <h2>Event Staff</h2>

      <form onSubmit={saveStaff}>
        <input
          type="number"
          name="organization_id"
          placeholder="Organization ID"
          value={formData.organization_id}
          onChange={handleChange}
        />

        <br /><br />

        <input
          type="number"
          name="event_id"
          placeholder="Event ID"
          value={formData.event_id}
          onChange={handleChange}
        />

        <br /><br />

        <input
          type="number"
          name="user_id"
          placeholder="Staff User ID"
          value={formData.user_id}
          onChange={handleChange}
        />

        <br /><br />

        <input
          type="text"
          name="designation"
          placeholder="Designation"
          value={formData.designation}
          onChange={handleChange}
        />

        <br /><br />

        <button type="submit">
          {editingId ? "Update Staff" : "Create Staff"}
        </button>
      </form>

      <hr />

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>Organization</th>
            <th>Event</th>
            <th>User</th>
            <th>Designation</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {staffList.map((staff) => (
            <tr key={staff.id}>
              <td>{staff.id}</td>
              <td>{staff.organization_id}</td>
              <td>{staff.event_id}</td>
              <td>{staff.user_id}</td>
              <td>{staff.designation}</td>

              <td>
                <button onClick={() => editStaff(staff)}>
                  Edit
                </button>

                <button
                  onClick={() => deleteStaff(staff.id)}
                  style={{ marginLeft: "10px" }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default EventStaff;