import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import CreateDoctorModal from "../components/CreateDoctorModal";

function Doctors() {

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);

  const fetchDoctors = async () => {

    try {

      setLoading(true);

      const res = await api.get("/doctors");

      setDoctors(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load doctors"
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleEdit = (doctor) => {
    setEditingDoctor(doctor);
    setShowCreateModal(true);
  };

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this doctor?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`/doctors/${id}`);

      toast.success(
        "Doctor deleted successfully"
      );

      fetchDoctors();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to delete doctor"
      );

    }

  };

  const handleClose = () => {
    setEditingDoctor(null);
    setShowCreateModal(false);
  };

  const filteredDoctors = doctors.filter(
    (doctor) =>
      doctor.full_name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      doctor.specialization
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      doctor.email
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >

        <h2>Doctors</h2>

        <button
          onClick={() => {
            setEditingDoctor(null);
            setShowCreateModal(true);
          }}
          style={{
            padding: "10px 18px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          + Add Doctor
        </button>

      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "20px",
        }}
      >

        <input
          type="text"
          placeholder="Search doctor..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          style={{
            width: "300px",
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "8px",
          }}
        />

        <button
          onClick={fetchDoctors}
          style={{
            background: "#16a34a",
            color: "#fff",
            border: "none",
            padding: "10px 18px",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Refresh
        </button>

      </div>

      <table
        border="1"
        cellPadding="10"
        width="100%"
        style={{
          borderCollapse: "collapse",
          background: "#fff",
        }}
      >

        <thead>

          <tr>
            <th>#</th>
            <th>Full Name</th>
            <th>Specialization</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>

        </thead>

        <tbody>

          {loading ? (

            <tr>
              <td
                colSpan="6"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                Loading...
              </td>
            </tr>

          ) : filteredDoctors.length > 0 ? (

            filteredDoctors.map((doctor, index) => (

              <tr key={doctor.id}>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {index + 1}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {doctor.full_name}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {doctor.specialization}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {doctor.phone}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {doctor.email}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >

                  <button
                    onClick={() =>
                      handleEdit(doctor)
                    }
                    style={{
                      background: "orange",
                      color: "#fff",
                      border: "none",
                      padding: "6px 12px",
                      marginRight: "10px",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      handleDelete(doctor.id)
                    }
                    style={{
                      background: "red",
                      color: "#fff",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>

                </td>

              </tr>

            ))

          ) : (

            <tr>

              <td
                colSpan="6"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                No doctors found
              </td>

            </tr>

          )}

        </tbody>

      </table>

      <CreateDoctorModal
        show={showCreateModal}
        onClose={handleClose}
        fetchDoctors={fetchDoctors}
        editingDoctor={editingDoctor}
      />

    </div>
  );
}

export default Doctors;