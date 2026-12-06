import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function CreatePharmacyModal({
  show,
  onClose,
  fetchMedicines,
  editingMedicine,
}) {

  const [loading, setLoading] = useState(false);

  const [hospitals, setHospitals] = useState([]);

  const [form, setForm] = useState({
    hospital_id: "",
    medicine_name: "",
    manufacturer: "",
    price: "",
    stock: "",
  });

  const fetchHospitals = async () => {

    try {

      const res = await api.get("/hospitals");

      setHospitals(res.data);

    } catch {

      toast.error(
        "Failed to load hospitals"
      );

    }

  };

  useEffect(() => {

    if (show) {
      fetchHospitals();
    }

    if (editingMedicine) {

      setForm({
        hospital_id: editingMedicine.hospital_id || "",
        medicine_name: editingMedicine.medicine_name || "",
        manufacturer: editingMedicine.manufacturer || "",
        price: editingMedicine.price || "",
        stock: editingMedicine.stock || "",
      });

    } else {

      setForm({
        hospital_id: "",
        medicine_name: "",
        manufacturer: "",
        price: "",
        stock: "",
      });

    }

  }, [editingMedicine, show]);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      !editingMedicine &&
      !form.hospital_id
    ) {
      toast.error("Please select hospital");
      return;
    }

    if (
      !form.medicine_name ||
      !form.manufacturer ||
      !form.price ||
      !form.stock
    ) {
      toast.error("Please fill all fields");
      return;
    }

    try {

      setLoading(true);

      if (editingMedicine) {

        await api.put(
          `/pharmacy/${editingMedicine.id}`,
          {
            medicine_name: form.medicine_name,
            manufacturer: form.manufacturer,
            price: Number(form.price),
            stock: Number(form.stock),
          }
        );

        toast.success(
          "Medicine updated successfully"
        );

      } else {

        await api.post("/pharmacy", {
          hospital_id: Number(form.hospital_id),
          medicine_name: form.medicine_name,
          manufacturer: form.manufacturer,
          price: Number(form.price),
          stock: Number(form.stock),
        });

        toast.success(
          "Medicine created successfully"
        );

      }

      fetchMedicines();

      onClose();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Operation failed"
      );

    } finally {

      setLoading(false);

    }

  };

  if (!show) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.4)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          background: "#fff",
          width: "520px",
          padding: "30px",
          borderRadius: "10px",
        }}
      >
        <h2 style={{ marginBottom: "20px" }}>
          {editingMedicine
            ? "Update Medicine"
            : "Create Medicine"}
        </h2>

        <form onSubmit={handleSubmit}>

          {!editingMedicine && (
            <select
              name="hospital_id"
              value={form.hospital_id}
              onChange={handleChange}
              required
              style={inputStyle}
            >
              <option value="">
                Select Hospital
              </option>

              {hospitals.map((hospital) => (
                <option
                  key={hospital.id}
                  value={hospital.id}
                >
                  {hospital.name}
                </option>
              ))}
            </select>
          )}

          <input
            type="text"
            name="medicine_name"
            placeholder="Medicine Name"
            value={form.medicine_name}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <input
            type="text"
            name="manufacturer"
            placeholder="Manufacturer"
            value={form.manufacturer}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <input
            type="number"
            name="price"
            placeholder="Price"
            value={form.price}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <input
            type="number"
            name="stock"
            placeholder="Stock Quantity"
            value={form.stock}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
              marginTop: "20px",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setForm({
                  hospital_id: "",
                  medicine_name: "",
                  manufacturer: "",
                  price: "",
                  stock: "",
                });

                onClose();
              }}
              style={{
                padding: "10px 18px",
                background: "#6b7280",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: "10px 18px",
                background: "#2563eb",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              {loading
                ? "Please wait..."
                : editingMedicine
                ? "Update Medicine"
                : "Create Medicine"}
            </button>
          </div>

        </form>

      </div>

    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px",
  marginBottom: "15px",
  border: "1px solid #ccc",
  borderRadius: "6px",
  boxSizing: "border-box",
};

export default CreatePharmacyModal;