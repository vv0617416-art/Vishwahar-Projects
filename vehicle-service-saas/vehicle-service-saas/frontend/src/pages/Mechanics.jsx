import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import "./Mechanics.css";

const API = "http://127.0.0.1:8000/mechanics";

function Mechanics() {
  const [mechanics, setMechanics] = useState([]);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    service_center_id: "",
    full_name: "",
    email: "",
    phone: "",
    specialization: "",
    experience: "",
    status: "Available",
  });

  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchMechanics();
  }, []);

  const fetchMechanics = async () => {
    try {
      const res = await axios.get(API);
      setMechanics(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, formData);
        alert("Mechanic Updated Successfully");
      } else {
        await axios.post(API, formData);
        alert("Mechanic Added Successfully");
      }

      setFormData({
        service_center_id: "",
        full_name: "",
        email: "",
        phone: "",
        specialization: "",
        experience: "",
        status: "Available",
      });

      setEditingId(null);
      fetchMechanics();
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  };

  const handleEdit = (mechanic) => {
    setEditingId(mechanic.id);

    setFormData({
      service_center_id: mechanic.service_center_id,
      full_name: mechanic.full_name,
      email: mechanic.email,
      phone: mechanic.phone,
      specialization: mechanic.specialization,
      experience: mechanic.experience,
      status: mechanic.status,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this mechanic?")) return;

    try {
      await axios.delete(`${API}/${id}`);
      fetchMechanics();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredMechanics = mechanics.filter(
    (m) =>
      m.full_name.toLowerCase().includes(search.toLowerCase()) ||
      m.specialization.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard-container">
      <Sidebar />

      <div className="dashboard-content">
        <h2 className="page-title">
          {editingId ? "Update Mechanic" : "Mechanic Management"}
        </h2>

        <form className="mechanic-form" onSubmit={handleSubmit}>
          <input
            type="number"
            name="service_center_id"
            placeholder="Service Center ID"
            value={formData.service_center_id}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="full_name"
            placeholder="Full Name"
            value={formData.full_name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="specialization"
            placeholder="Specialization"
            value={formData.specialization}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="experience"
            placeholder="Experience (Years)"
            value={formData.experience}
            onChange={handleChange}
            required
          />

          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="Available">Available</option>
            <option value="Busy">Busy</option>
            <option value="On Leave">On Leave</option>
          </select>

          <button type="submit">
            {editingId ? "Update Mechanic" : "Add Mechanic"}
          </button>
        </form>

        <input
          className="search-box"
          type="text"
          placeholder="Search by name, email or specialization..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <table className="mechanic-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Service Center</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Specialization</th>
              <th>Experience</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredMechanics.length > 0 ? (
              filteredMechanics.map((mechanic) => (
                <tr key={mechanic.id}>
                  <td>{mechanic.id}</td>
                  <td>{mechanic.service_center_id}</td>
                  <td>{mechanic.full_name}</td>
                  <td>{mechanic.email}</td>
                  <td>{mechanic.phone}</td>
                  <td>{mechanic.specialization}</td>
                  <td>{mechanic.experience} Years</td>
                  <td>{mechanic.status}</td>

                  <td>
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(mechanic)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(mechanic.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" style={{ textAlign: "center" }}>
                  No mechanics found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Mechanics;