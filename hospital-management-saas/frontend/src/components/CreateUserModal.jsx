import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function CreateUserModal({
  show,
  onClose,
  fetchUsers,
  editingUser,
}) {

  const [loading, setLoading] = useState(false);

  const [hospitals, setHospitals] = useState([]);

  const role = localStorage.getItem("role");

  const [form, setForm] = useState({
    hospital_id: "",
    full_name: "",
    email: "",
    password: "",
    role: "",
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

    if (show && role === "Super Admin") {
      fetchHospitals();
    }

    if (editingUser) {

      setForm({
        hospital_id: editingUser.hospital_id || "",
        full_name: editingUser.full_name || "",
        email: editingUser.email || "",
        password: "",
        role: editingUser.role || "",
      });

    } else {

      setForm({
        hospital_id:
          role === "Hospital Admin"
            ? localStorage.getItem("hospital_id")
            : "",
        full_name: "",
        email: "",
        password: "",
        role: "",
      });

    }

  }, [editingUser, show]);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      setLoading(true);

      if (editingUser) {

        await api.put(
          `/users/${editingUser.id}`,
          {
            hospital_id: Number(form.hospital_id),
            full_name: form.full_name,
            email: form.email,
            role: form.role,
          }
        );

        toast.success(
          "User updated successfully"
        );

      } else {

        await api.post("/users", {
          hospital_id: Number(form.hospital_id),
          full_name: form.full_name,
          email: form.email,
          password: form.password,
          role: form.role,
        });

        toast.success(
          "User created successfully"
        );

      }

      fetchUsers();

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
          width: "500px",
          padding: "30px",
          borderRadius: "10px",
        }}
      >
        <h2 style={{ marginBottom: "20px" }}>
          {editingUser
            ? "Update User"
            : "Create User"}
        </h2>

        <form onSubmit={handleSubmit}>

          {role === "Super Admin" && (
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
            name="full_name"
            placeholder="Full Name"
            value={form.full_name}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          {!editingUser && (
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          )}

          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="">
              Select Role
            </option>

            <option value="Hospital Admin">
              Hospital Admin
            </option>

            <option value="Doctor">
              Doctor
            </option>

            <option value="Receptionist">
              Receptionist
            </option>

            <option value="Lab Technician">
              Lab Technician
            </option>

            <option value="Pharmacist">
              Pharmacist
            </option>

            <option value="Patient">
              Patient
            </option>
          </select>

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
                : editingUser
                ? "Update User"
                : "Create User"}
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

export default CreateUserModal;