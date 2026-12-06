import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function CreateDepartmentModal({
  show,
  onClose,
  fetchDepartments,
  editingDepartment,
}) {

  const [loading, setLoading] = useState(false);

  const [hospitals, setHospitals] = useState([]);

  const role = localStorage.getItem("role");

  const [form, setForm] = useState({
    hospital_id: "",
    department_name: "",
  });

  const fetchHospitals = async () => {

    try {

      const res = await api.get("/hospitals");

      setHospitals(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load hospitals"
      );

    }

  };

  useEffect(() => {

    if (
      show &&
      role === "Super Admin"
    ) {
      fetchHospitals();
    }

    if (editingDepartment) {

      setForm({
        hospital_id:
          editingDepartment.hospital_id || "",
        department_name:
          editingDepartment.department_name || "",
      });

    } else {

      setForm({
        hospital_id: "",
        department_name: "",
      });

    }

  }, [editingDepartment, show]);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    const hospitalId =
      role === "Super Admin"
        ? Number(form.hospital_id)
        : Number(
            localStorage.getItem("hospital_id")
          );

    if (
      role === "Super Admin" &&
      !hospitalId
    ) {
      toast.error("Please select a hospital");
      return;
    }

    if (!form.department_name.trim()) {
      toast.error(
        "Department name is required"
      );
      return;
    }

    try {

      setLoading(true);

      if (editingDepartment) {

        await api.put(
          `/departments/${editingDepartment.id}`,
          {
            department_name:
              form.department_name,
          }
        );

        toast.success(
          "Department updated successfully"
        );

      } else {

        await api.post("/departments", {
          hospital_id: hospitalId,
          department_name:
            form.department_name,
        });

        toast.success(
          "Department created successfully"
        );

      }

      fetchDepartments();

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
          width: "450px",
          padding: "30px",
          borderRadius: "10px",
        }}
      >
        <h2 style={{ marginBottom: "20px" }}>
          {editingDepartment
            ? "Update Department"
            : "Create Department"}
        </h2>

        <form onSubmit={handleSubmit}>

          {role === "Super Admin" &&
            !editingDepartment && (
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
                    {hospital.hospital_name}
                  </option>
                ))}
              </select>
          )}

          <input
            type="text"
            name="department_name"
            placeholder="Department Name"
            value={form.department_name}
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
                  department_name: "",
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
                : editingDepartment
                ? "Update Department"
                : "Create Department"}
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

export default CreateDepartmentModal;