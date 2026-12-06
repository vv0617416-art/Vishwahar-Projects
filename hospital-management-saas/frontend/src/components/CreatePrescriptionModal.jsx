import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function CreatePrescriptionModal({
  show,
  onClose,
  fetchPrescriptions,
  editingPrescription,
}) {

  const role = localStorage.getItem("role");
  const hospitalId = localStorage.getItem("hospital_id");

  const [loading, setLoading] = useState(false);

  const [hospitals, setHospitals] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [form, setForm] = useState({
    hospital_id: "",
    patient_id: "",
    doctor_id: "",
    medicine_name: "",
    dosage: "",
    instructions: "",
  });

  const fetchDropdowns = async () => {

    try {

      if (role === "Super Admin") {

        const hospitalRes = await api.get("/hospitals");
        setHospitals(hospitalRes.data);

      }

      const [patientRes, doctorRes] = await Promise.all([
        api.get("/patients"),
        api.get("/doctors"),
      ]);

      setPatients(patientRes.data);
      setDoctors(doctorRes.data);

    } catch {

      toast.error("Failed to load dropdown data");

    }

  };

  useEffect(() => {

    if (show) {
      fetchDropdowns();
    }

    if (editingPrescription) {

      setForm({
        hospital_id: editingPrescription.hospital_id || "",
        patient_id: editingPrescription.patient_id || "",
        doctor_id: editingPrescription.doctor_id || "",
        medicine_name: editingPrescription.medicine_name || "",
        dosage: editingPrescription.dosage || "",
        instructions: editingPrescription.instructions || "",
      });

    } else {

      setForm({
        hospital_id:
          role === "Doctor"
            ? hospitalId
            : "",
        patient_id: "",
        doctor_id: "",
        medicine_name: "",
        dosage: "",
        instructions: "",
      });

    }

  }, [editingPrescription, show]);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      !editingPrescription &&
      (
        (role === "Super Admin" && !form.hospital_id) ||
        !form.patient_id ||
        !form.doctor_id
      )
    ) {
      toast.error(
        "Please fill all required fields"
      );
      return;
    }

    if (
      !form.medicine_name ||
      !form.dosage ||
      !form.instructions
    ) {
      toast.error(
        "Please fill all fields"
      );
      return;
    }

    try {

      setLoading(true);

      if (editingPrescription) {

        await api.put(
          `/prescriptions/${editingPrescription.id}`,
          {
            medicine_name: form.medicine_name,
            dosage: form.dosage,
            instructions: form.instructions,
          }
        );

        toast.success(
          "Prescription updated successfully"
        );

      } else {

        await api.post("/prescriptions", {

          hospital_id: Number(
            role === "Doctor"
              ? hospitalId
              : form.hospital_id
          ),

          patient_id: Number(form.patient_id),

          doctor_id: Number(form.doctor_id),

          medicine_name: form.medicine_name,

          dosage: form.dosage,

          instructions: form.instructions,

        });

        toast.success(
          "Prescription created successfully"
        );

      }

      fetchPrescriptions();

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
          {editingPrescription
            ? "Update Prescription"
            : "Create Prescription"}
        </h2>

        <form onSubmit={handleSubmit}>

          {!editingPrescription && role === "Super Admin" && (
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

          {!editingPrescription && (
            <>
              <select
                name="patient_id"
                value={form.patient_id}
                onChange={handleChange}
                required
                style={inputStyle}
              >
                <option value="">
                  Select Patient
                </option>

                {patients
                  .filter((patient) =>
                    role === "Super Admin"
                      ? patient.hospital_id === Number(form.hospital_id)
                      : patient.hospital_id === Number(hospitalId)
                  )
                  .map((patient) => (
                    <option
                      key={patient.id}
                      value={patient.id}
                    >
                      {patient.full_name}
                    </option>
                  ))}
              </select>

              <select
                name="doctor_id"
                value={form.doctor_id}
                onChange={handleChange}
                required
                style={inputStyle}
              >
                <option value="">
                  Select Doctor
                </option>

                {doctors
                  .filter((doctor) =>
                    role === "Super Admin"
                      ? doctor.hospital_id === Number(form.hospital_id)
                      : doctor.hospital_id === Number(hospitalId)
                  )
                  .map((doctor) => (
                    <option
                      key={doctor.id}
                      value={doctor.id}
                    >
                      {doctor.full_name}
                    </option>
                  ))}
              </select>
            </>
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
            name="dosage"
            placeholder="Dosage"
            value={form.dosage}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <textarea
            name="instructions"
            placeholder="Instructions"
            value={form.instructions}
            onChange={handleChange}
            rows="4"
            required
            style={{
              ...inputStyle,
              resize: "vertical",
            }}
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
                    role === "Doctor"
                      ? hospitalId
                      : "",
                  patient_id: "",
                  doctor_id: "",
                  medicine_name: "",
                  dosage: "",
                  instructions: "",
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
                : editingPrescription
                ? "Update Prescription"
                : "Create Prescription"}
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

export default CreatePrescriptionModal;