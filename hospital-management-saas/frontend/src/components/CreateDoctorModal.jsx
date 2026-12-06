import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function CreateDoctorModal({
  show,
  onClose,
  fetchDoctors,
  editingDoctor,
}) {

  const role = localStorage.getItem("role");

  const hospitalId = localStorage.getItem("hospital_id");

  const [loading, setLoading] = useState(false);

  const [hospitals, setHospitals] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [form, setForm] = useState({
    hospital_id: "",
    department_id: "",
    full_name: "",
    specialization: "",
    phone: "",
    email: "",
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

  const fetchDepartments = async () => {
    try {

      const res = await api.get("/departments");

      setDepartments(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load departments"
      );

    }
  };

  useEffect(() => {

    if (show) {

      if (role === "Super Admin") {

        fetchHospitals();

      }

      fetchDepartments();

    }

    if (editingDoctor) {

      setForm({
        hospital_id: editingDoctor.hospital_id || "",
        department_id: editingDoctor.department_id || "",
        full_name: editingDoctor.full_name || "",
        specialization: editingDoctor.specialization || "",
        phone: editingDoctor.phone || "",
        email: editingDoctor.email || "",
      });

    } else {

      setForm({
        hospital_id:
          role === "Hospital Admin"
            ? hospitalId
            : "",
        department_id: "",
        full_name: "",
        specialization: "",
        phone: "",
        email: "",
      });

    }

  }, [editingDoctor, show]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      !editingDoctor &&
      (
        (role === "Super Admin" && !form.hospital_id) ||
        !form.department_id
      )
    ) {
      toast.error(
        "Please select hospital and department"
      );
      return;
    }

    if (
      !form.full_name ||
      !form.specialization ||
      !form.phone ||
      !form.email
    ) {
      toast.error("Please fill all fields");
      return;
    }

    try {

      setLoading(true);

      if (editingDoctor) {

        await api.put(
          `/doctors/${editingDoctor.id}`,
          {
            full_name: form.full_name,
            specialization: form.specialization,
            phone: form.phone,
            email: form.email,
          }
        );

        toast.success(
          "Doctor updated successfully"
        );

      } else {

        await api.post("/doctors", {

          hospital_id: Number(
            role === "Hospital Admin"
              ? hospitalId
              : form.hospital_id
          ),

          department_id: Number(form.department_id),

          full_name: form.full_name,

          specialization: form.specialization,

          phone: form.phone,

          email: form.email,

        });

        toast.success(
          "Doctor created successfully"
        );

      }

      fetchDoctors();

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
          {editingDoctor
            ? "Update Doctor"
            : "Create Doctor"}
        </h2>

        <form onSubmit={handleSubmit}>

          {!editingDoctor && role === "Super Admin" && (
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

          {!editingDoctor && (
            <select
              name="department_id"
              value={form.department_id}
              onChange={handleChange}
              required
              style={inputStyle}
            >
              <option value="">
                Select Department
              </option>

              {departments
                .filter((department) =>
                  role === "Hospital Admin"
                    ? department.hospital_id === Number(hospitalId)
                    : form.hospital_id
                    ? department.hospital_id === Number(form.hospital_id)
                    : true
                )
                .map((department) => (
                  <option
                    key={department.id}
                    value={department.id}
                  >
                    {department.department_name}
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
            type="text"
            name="specialization"
            placeholder="Specialization"
            value={form.specialization}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <input
            type="text"
            name="phone"
            placeholder="Phone"
            value={form.phone}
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
                  department_id: "",
                  full_name: "",
                  specialization: "",
                  phone: "",
                  email: "",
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
                : editingDoctor
                ? "Update Doctor"
                : "Create Doctor"}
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

export default CreateDoctorModal;