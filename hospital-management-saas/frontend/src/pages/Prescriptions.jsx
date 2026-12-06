import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import CreatePrescriptionModal from "../components/CreatePrescriptionModal";

function Prescriptions() {

  const role = localStorage.getItem("role");

  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingPrescription, setEditingPrescription] = useState(null);

  const fetchPrescriptions = async () => {

    try {

      setLoading(true);

      let res;

      if (role === "Patient") {
        res = await api.get("/prescriptions/my");
      } else {
        res = await api.get("/prescriptions");
      }

      setPrescriptions(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load prescriptions"
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);
  const handleDownload = async (id) => {

  try {

    const token = localStorage.getItem("token");

    const response = await fetch(
      `http://127.0.0.1:8000/prescriptions/${id}/pdf`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const blob = await response.blob();

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `Prescription_${id}.pdf`;

    link.click();

    window.URL.revokeObjectURL(url);

  } catch {

    toast.error("Download failed");

  }

};

  const handleEdit = (prescription) => {
    setEditingPrescription(prescription);
    setShowCreateModal(true);
  };

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this prescription?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`/prescriptions/${id}`);

      toast.success(
        "Prescription deleted successfully"
      );

      fetchPrescriptions();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to delete prescription"
      );

    }

  };

  const handleClose = () => {
    setEditingPrescription(null);
    setShowCreateModal(false);
  };

  const filteredPrescriptions = prescriptions.filter(
    (prescription) =>
      prescription.medicine_name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      prescription.dosage
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      prescription.instructions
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

        <h2>Prescriptions</h2>

        {role !== "Patient" && (
          <button
            onClick={() => {
              setEditingPrescription(null);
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
            + Add Prescription
          </button>
        )}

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
          placeholder="Search prescription..."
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
          onClick={fetchPrescriptions}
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
            <th>Medicine</th>
            <th>Dosage</th>
            <th>Instructions</th>

            {role !== "Patient" && (
              <th>Actions</th>
            )}

            <th>PDF</th>
          </tr>
        </thead>

        <tbody>

          {loading ? (

            <tr>
              <td
                colSpan={role === "Patient" ? 7 : 8}
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                Loading...
              </td>
            </tr>

          ) : filteredPrescriptions.length > 0 ? (

            filteredPrescriptions.map((prescription, index) => (

              <tr key={prescription.id}>

                <td style={{ textAlign: "center" }}>
                  {index + 1}
                </td>

                <td style={{ textAlign: "center" }}>
                  {prescription.patient_id}
                </td>

                <td style={{ textAlign: "center" }}>
                  {prescription.doctor_id}
                </td>

                <td style={{ textAlign: "center" }}>
                  {prescription.medicine_name}
                </td>

                <td style={{ textAlign: "center" }}>
                  {prescription.dosage}
                </td>

                <td style={{ textAlign: "center" }}>
                  {prescription.instructions}
                </td>

                {role !== "Patient" && (
                  <td
                    style={{
                      textAlign: "center",
                    }}
                  >
                    <button
                      onClick={() =>
                        handleEdit(prescription)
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
                        handleDelete(prescription.id)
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
                )}

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  <button
  onClick={() =>
    handleDownload(prescription.id)
  }
  style={{
    background: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "6px 12px",
    borderRadius: "5px",
    cursor: "pointer",
  }}
>
  Download PDF
</button>
                </td>

              </tr>

            ))

          ) : (

            <tr>
              <td
                colSpan={role === "Patient" ? 7 : 8}
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                No prescriptions found
              </td>
            </tr>

          )}

        </tbody>

      </table>

      {role !== "Patient" && (
        <CreatePrescriptionModal
          show={showCreateModal}
          onClose={handleClose}
          fetchPrescriptions={fetchPrescriptions}
          editingPrescription={editingPrescription}
        />
      )}

    </div>
  );
}

export default Prescriptions;