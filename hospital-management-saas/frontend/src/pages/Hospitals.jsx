import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import CreateHospitalModal from "../components/CreateHospitalModal";

function Hospitals() {
  const [hospitals, setHospitals] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingHospital, setEditingHospital] = useState(null);

  const fetchHospitals = async () => {
    try {
      const res = await api.get("/hospitals");
      setHospitals(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to load hospitals"
      );
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, []);

  const handleEdit = (hospital) => {
    setEditingHospital(hospital);
    setShowCreateModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this hospital?")) {
      return;
    }

    try {
      await api.delete(`/hospitals/${id}`);

      toast.success("Hospital deleted successfully");

      fetchHospitals();
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
        "Failed to delete hospital"
      );
    }
  };

  const handleClose = () => {
    setEditingHospital(null);
    setShowCreateModal(false);
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h2>Hospitals</h2>

        <button
          onClick={() => {
            setEditingHospital(null);
            setShowCreateModal(true);
          }}
          style={{
            padding: "10px 18px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
          }}
        >
          + Add Hospital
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
            <th>ID</th>
            <th>Hospital Name</th>
            <th>Address</th>
            <th>Subscription Plan</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {hospitals.length > 0 ? (
            hospitals.map((hospital) => (
              <tr key={hospital.id}>
                <td>{hospital.id}</td>
                <td>{hospital.hospital_name}</td>
                <td>{hospital.address}</td>
                <td>{hospital.subscription_plan}</td>

                <td>
                  <button
                    onClick={() => handleEdit(hospital)}
                    style={{
                      background: "orange",
                      color: "#fff",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: 5,
                      cursor: "pointer",
                      marginRight: 10,
                    }}
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(hospital.id)}
                    style={{
                      background: "red",
                      color: "#fff",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: 5,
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
                colSpan="5"
                style={{
                  textAlign: "center",
                }}
              >
                No hospitals found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <CreateHospitalModal
        show={showCreateModal}
        onClose={handleClose}
        fetchHospitals={fetchHospitals}
        editingHospital={editingHospital}
      />
    </div>
  );
}

export default Hospitals;