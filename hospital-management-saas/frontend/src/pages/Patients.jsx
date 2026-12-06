import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import CreatePatientModal from "../components/CreatePatientModal";

function Patients() {

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);

  const fetchPatients = async () => {

    try {

      setLoading(true);

      const res = await api.get("/patients");

      setPatients(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load patients"
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleEdit = (patient) => {
    setEditingPatient(patient);
    setShowCreateModal(true);
  };

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this patient?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`/patients/${id}`);

      toast.success(
        "Patient deleted successfully"
      );

      fetchPatients();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to delete patient"
      );

    }

  };

  const handleClose = () => {
    setEditingPatient(null);
    setShowCreateModal(false);
  };

  const filteredPatients = patients.filter(
    (patient) =>
      patient.full_name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      patient.email
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      patient.phone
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

        <h2>Patients</h2>

        <button
          onClick={() => {
            setEditingPatient(null);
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
          + Add Patient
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
          placeholder="Search patient..."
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
          onClick={fetchPatients}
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
            <th>Age</th>
            <th>Gender</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Actions</th>

          </tr>

        </thead>

        <tbody>

          {loading ? (

            <tr>
              <td
                colSpan="7"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                Loading...
              </td>
            </tr>

          ) : filteredPatients.length > 0 ? (

            filteredPatients.map((patient, index) => (

              <tr key={patient.id}>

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
                  {patient.full_name}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {patient.age}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {patient.gender}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {patient.phone}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {patient.email}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >

                  <button
                    onClick={() =>
                      handleEdit(patient)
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
                      handleDelete(patient.id)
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
                colSpan="7"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                No patients found
              </td>

            </tr>

          )}

        </tbody>

      </table>

      <CreatePatientModal
        show={showCreateModal}
        onClose={handleClose}
        fetchPatients={fetchPatients}
        editingPatient={editingPatient}
      />

    </div>
  );
}

export default Patients;