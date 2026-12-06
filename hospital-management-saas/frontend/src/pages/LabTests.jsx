import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import CreateLabTestModal from "../components/CreateLabTestModal";

function LabTests() {

  const role = localStorage.getItem("role");

  const [labTests, setLabTests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingLabTest, setEditingLabTest] = useState(null);

  // ==========================
  // Fetch Lab Tests
  // ==========================

  const fetchLabTests = async () => {

    try {

      setLoading(true);

      const res = await api.get("/lab-tests");

      setLabTests(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load lab tests"
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchLabTests();
  }, []);

  // ==========================
  // Download PDF
  // ==========================

  // ==========================
// Download PDF
// ==========================

const handleDownload = async (id) => {

  try {

    const token = localStorage.getItem("token");

    const response = await fetch(
      `http://127.0.0.1:8000/lab-tests/pdf/${id}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Download failed");
    }

    const blob = await response.blob();

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `Lab_Report_${id}.pdf`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    window.URL.revokeObjectURL(url);

    toast.success("PDF Downloaded Successfully");

  } catch (err) {

    toast.error(
      err.message || "Download failed"
    );

  }

};

  // ==========================
  // Edit
  // ==========================

  const handleEdit = (labTest) => {

    setEditingLabTest(labTest);
    setShowCreateModal(true);

  };

  // ==========================
  // Delete
  // ==========================

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this lab test?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`/lab-tests/${id}`);

      toast.success(
        "Lab test deleted successfully"
      );

      fetchLabTests();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to delete lab test"
      );

    }

  };

  const handleClose = () => {

    setEditingLabTest(null);
    setShowCreateModal(false);

  };

  const filteredLabTests = labTests.filter(
    (labTest) =>
      labTest.test_name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      labTest.test_result
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      labTest.status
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

        <h2>Lab Tests</h2>

        {role !== "Patient" && (
          <button
            onClick={() => {
              setEditingLabTest(null);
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
            + Add Lab Test
          </button>
        )}

      </div>

      {/* Search + Refresh */}

      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "20px",
        }}
      >

        <input
          type="text"
          placeholder="Search by test name, result or status..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: 1,
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "6px",
          }}
        />

        <button
          onClick={fetchLabTests}
          style={{
            padding: "10px 18px",
            background: "#6b7280",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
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
            <th>Test Name</th>
            <th>Test Result</th>
            <th>Status</th>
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

          ) : filteredLabTests.length > 0 ? (

            filteredLabTests.map((labTest, index) => (

              <tr key={labTest.id}>

                <td style={{ textAlign: "center" }}>
                  {index + 1}
                </td>

                <td style={{ textAlign: "center" }}>
                  {labTest.patient_id}
                </td>

                <td style={{ textAlign: "center" }}>
                  {labTest.doctor_id}
                </td>

                <td style={{ textAlign: "center" }}>
                  {labTest.test_name}
                </td>

                <td style={{ textAlign: "center" }}>
                  {labTest.test_result}
                </td>

                <td style={{ textAlign: "center" }}>
                  {labTest.status}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >

                  <button
                    onClick={() =>
                      handleDownload(labTest.id)
                    }
                    style={{
                      background: "#2563eb",
                      color: "#fff",
                      border: "none",
                      padding: "6px 12px",
                      marginRight: "8px",
                      borderRadius: "5px",
                      cursor: "pointer",
                    }}
                  >
                    Download PDF
                  </button>

                  {role !== "Patient" && (
                    <>
                      <button
                        onClick={() =>
                          handleEdit(labTest)
                        }
                        style={{
                          background: "orange",
                          color: "#fff",
                          border: "none",
                          padding: "6px 12px",
                          marginRight: "8px",
                          borderRadius: "5px",
                          cursor: "pointer",
                        }}
                      >
                        Edit
                      </button>

                      <button
                        onClick={() =>
                          handleDelete(labTest.id)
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
                    </>
                  )}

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
                No lab tests found
              </td>

            </tr>

          )}

        </tbody>

      </table>

      <CreateLabTestModal
        show={showCreateModal}
        onClose={handleClose}
        fetchLabTests={fetchLabTests}
        editingLabTest={editingLabTest}
      />

    </div>
  );

}

export default LabTests;