import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function CreatePatientModal({
  show,
  onClose,
  fetchPatients,
  editingPatient,
}) {

  const role = localStorage.getItem("role");

  const hospitalId = Number(
    localStorage.getItem("hospital_id")
  );

  const [loading, setLoading] = useState(false);

  const [hospitals, setHospitals] = useState([]);

  const [form, setForm] = useState({
    hospital_id: hospitalId,
    full_name: "",
    age: "",
    gender: "",
    phone: "",
    email: "",
    address: "",
    date_of_birth: "",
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

    if (editingPatient) {

      setForm({
        hospital_id: editingPatient.hospital_id,
        full_name: editingPatient.full_name,
        age: editingPatient.age,
        gender: editingPatient.gender,
        phone: editingPatient.phone,
        email: editingPatient.email,
        address: editingPatient.address,
        date_of_birth: editingPatient.date_of_birth,
      });

    } else {

      setForm({

        hospital_id:
          role === "Super Admin"
            ? ""
            : hospitalId,

        full_name: "",
        age: "",
        gender: "",
        phone: "",
        email: "",
        address: "",
        date_of_birth: "",

      });

    }

  }, [show, editingPatient]);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      role === "Super Admin" &&
      !editingPatient &&
      !form.hospital_id
    ) {
      toast.error("Please select a hospital");
      return;
    }

    if (
      !form.full_name ||
      !form.age ||
      !form.gender ||
      !form.phone ||
      !form.email ||
      !form.address ||
      !form.date_of_birth
    ) {
      toast.error("Please fill all fields");
      return;
    }

    try {

      setLoading(true);

      const payload = {

        hospital_id:
          role === "Super Admin"
            ? Number(form.hospital_id)
            : Number(hospitalId),

        full_name: form.full_name,

        age: Number(form.age),

        gender: form.gender,

        phone: form.phone,

        email: form.email,

        address: form.address,

        date_of_birth: form.date_of_birth,

      };

      if (editingPatient) {

        await api.put(
          `/patients/${editingPatient.id}`,
          payload
        );

        toast.success(
          "Patient updated successfully"
        );

      } else {

        await api.post(
          "/patients",
          payload
        );

        toast.success(
          "Patient created successfully"
        );

      }

      fetchPatients();

      onClose();

    } catch (err) {

      console.log(err.response?.data);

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
          {editingPatient
            ? "Update Patient"
            : "Create Patient"}
        </h2>

        <form onSubmit={handleSubmit}>

          {!editingPatient &&
            role === "Super Admin" && (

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
            type="number"
            name="age"
            placeholder="Age"
            value={form.age}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <select
            name="gender"
            value={form.gender}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="">
              Select Gender
            </option>

            <option value="Male">
              Male
            </option>

            <option value="Female">
              Female
            </option>

            <option value="Other">
              Other
            </option>
          </select>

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

          <textarea
            name="address"
            placeholder="Address"
            value={form.address}
            onChange={handleChange}
            rows="3"
            required
            style={{
              ...inputStyle,
              resize: "vertical",
            }}
          />

          <input
            type="date"
            name="date_of_birth"
            value={form.date_of_birth}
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

                  hospital_id:
                    role === "Super Admin"
                      ? ""
                      : hospitalId,

                  full_name: "",
                  age: "",
                  gender: "",
                  phone: "",
                  email: "",
                  address: "",
                  date_of_birth: "",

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
                : editingPatient
                ? "Update Patient"
                : "Create Patient"}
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

export default CreatePatientModal;