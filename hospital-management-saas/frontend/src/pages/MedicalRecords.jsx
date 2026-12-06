import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import CreateMedicalRecordModal from "../components/CreateMedicalRecordModal";

function MedicalRecords() {

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);

  const fetchRecords = async () => {

    try {

      setLoading(true);

      const res = await api.get("/medical-records");

      setRecords(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load medical records"
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleEdit = (record) => {
    setEditingRecord(record);
    setShowCreateModal(true);
  };

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this medical record?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`/medical-records/${id}`);

      toast.success(
        "Medical record deleted successfully"
      );

      fetchRecords();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to delete medical record"
      );

    }

  };

  const handleClose = () => {
    setEditingRecord(null);
    setShowCreateModal(false);
  };

  const filteredRecords = records.filter(
    (record) =>
      record.diagnosis
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      record.treatment
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      record.notes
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

        <h2>Medical Records</h2>

        <button
          onClick={() => {
            setEditingRecord(null);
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
          + Add Medical Record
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
          placeholder="Search medical record..."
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
          onClick={fetchRecords}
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
            <th>Patient ID</th>
            <th>Doctor ID</th>
            <th>Diagnosis</th>
            <th>Treatment</th>
            <th>Notes</th>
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

          ) : filteredRecords.length > 0 ? (

            filteredRecords.map((record, index) => (

              <tr key={record.id}>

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
                  {record.patient_id}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {record.doctor_id}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {record.diagnosis}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {record.treatment}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {record.notes}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >

                  <button
                    onClick={() =>
                      handleEdit(record)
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
                      handleDelete(record.id)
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
                No medical records found
              </td>

            </tr>

          )}

        </tbody>

      </table>

      <CreateMedicalRecordModal
        show={showCreateModal}
        onClose={handleClose}
        fetchRecords={fetchRecords}
        editingRecord={editingRecord}
      />

    </div>
  );
}

export default MedicalRecords;