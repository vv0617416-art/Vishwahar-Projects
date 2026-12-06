import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function CreateHospitalModal({
  show,
  onClose,
  fetchHospitals,
  editingHospital,
}) {
  const [form, setForm] = useState({
    hospital_name: "",
    address: "",
    subscription_plan: "",
  });

  useEffect(() => {
    if (editingHospital) {
      setForm({
        hospital_name: editingHospital.hospital_name || "",
        address: editingHospital.address || "",
        subscription_plan:
          editingHospital.subscription_plan || "",
      });
    } else {
      setForm({
        hospital_name: "",
        address: "",
        subscription_plan: "",
      });
    }
  }, [editingHospital, show]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingHospital) {
        await api.put(
          `/hospitals/${editingHospital.id}`,
          form
        );

        toast.success(
          "Hospital updated successfully"
        );
      } else {
        await api.post(
          "/hospitals",
          form
        );

        toast.success(
          "Hospital created successfully"
        );
      }

      fetchHospitals();
      onClose();

    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
        "Operation failed"
      );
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
          padding: 30,
          width: 450,
          borderRadius: 10,
        }}
      >
        <h2>
          {editingHospital
            ? "Update Hospital"
            : "Create Hospital"}
        </h2>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            name="hospital_name"
            placeholder="Hospital Name"
            value={form.hospital_name}
            onChange={handleChange}
            required
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "15px",
              border: "1px solid #ccc",
              borderRadius: "6px",
              boxSizing: "border-box",
            }}
          />

          <input
            type="text"
            name="address"
            placeholder="Address"
            value={form.address}
            onChange={handleChange}
            required
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "15px",
              border: "1px solid #ccc",
              borderRadius: "6px",
              boxSizing: "border-box",
            }}
          />

          <input
            type="text"
            name="subscription_plan"
            placeholder="Subscription Plan"
            value={form.subscription_plan}
            onChange={handleChange}
            required
            style={{
              width: "100%",
              padding: "10px",
              marginBottom: "20px",
              border: "1px solid #ccc",
              borderRadius: "6px",
              boxSizing: "border-box",
            }}
          />

          <button
            type="submit"
            style={{
              padding: "10px 18px",
              background: "#2563eb",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            {editingHospital ? "Update" : "Create"}
          </button>

          <button
            type="button"
            onClick={onClose}
            style={{
              marginLeft: "10px",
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

        </form>
      </div>
    </div>
  );
}

export default CreateHospitalModal;