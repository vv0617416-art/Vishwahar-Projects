import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import CreatePharmacyModal from "../components/CreatePharmacyModal";

function Pharmacy() {

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);

  const fetchMedicines = async () => {

    try {

      setLoading(true);

      const res = await api.get("/pharmacy");

      setMedicines(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load medicines"
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const handleEdit = (medicine) => {
    setEditingMedicine(medicine);
    setShowCreateModal(true);
  };

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this medicine?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`/pharmacy/${id}`);

      toast.success(
        "Medicine deleted successfully"
      );

      fetchMedicines();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to delete medicine"
      );

    }

  };

  const handleClose = () => {
    setEditingMedicine(null);
    setShowCreateModal(false);
  };

  const filteredMedicines = medicines.filter(
    (medicine) =>
      medicine.medicine_name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      medicine.manufacturer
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

        <h2>Pharmacy</h2>

        <button
          onClick={() => {
            setEditingMedicine(null);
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
          + Add Medicine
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
          placeholder="Search medicine..."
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
          onClick={fetchMedicines}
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
            <th>Medicine Name</th>
            <th>Manufacturer</th>
            <th>Price</th>
            <th>Stock</th>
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

          ) : filteredMedicines.length > 0 ? (

            filteredMedicines.map((medicine, index) => (

              <tr key={medicine.id}>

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
                  {medicine.medicine_name}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {medicine.manufacturer}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  ₹{medicine.price}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >
                  {medicine.stock}
                </td>

                <td
                  style={{
                    textAlign: "center",
                  }}
                >

                  <button
                    onClick={() =>
                      handleEdit(medicine)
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
                      handleDelete(medicine.id)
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
                No medicines found
              </td>

            </tr>

          )}

        </tbody>

      </table>

      <CreatePharmacyModal
        show={showCreateModal}
        onClose={handleClose}
        fetchMedicines={fetchMedicines}
        editingMedicine={editingMedicine}
      />

    </div>
  );
}

export default Pharmacy;