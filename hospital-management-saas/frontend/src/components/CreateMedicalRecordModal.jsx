import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function CreateMedicalRecordModal({
  show,
  onClose,
  fetchRecords,
  editingRecord,
}) {

  const role = localStorage.getItem("role");

  const hospitalId = localStorage.getItem("hospital_id");

  const [loading, setLoading] = useState(false);

  const [hospitals, setHospitals] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [form, setForm] = useState({
    hospital_id:
      role === "Super Admin"
        ? ""
        : hospitalId,
    patient_id: "",
    doctor_id: "",
    diagnosis: "",
    treatment: "",
    notes: "",
  });

  const fetchDropdowns = async () => {

    try {

      const requests = [];

      if (role === "Super Admin") {
        requests.push(api.get("/hospitals"));
      }

      requests.push(api.get("/patients"));
      requests.push(api.get("/doctors"));

      const responses = await Promise.all(requests);

      if (role === "Super Admin") {

        setHospitals(responses[0].data);
        setPatients(responses[1].data);
        setDoctors(responses[2].data);

      } else {

        setPatients(responses[0].data);
        setDoctors(responses[1].data);

      }

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load dropdown data"
      );

    }

  };

  useEffect(() => {

    if (show) {

      fetchDropdowns();

    }

    if (editingRecord) {

      setForm({
        hospital_id: editingRecord.hospital_id || "",
        patient_id: editingRecord.patient_id || "",
        doctor_id: editingRecord.doctor_id || "",
        diagnosis: editingRecord.diagnosis || "",
        treatment: editingRecord.treatment || "",
        notes: editingRecord.notes || "",
      });

    } else {

      setForm({

        hospital_id:
          role === "Super Admin"
            ? ""
            : hospitalId,

        patient_id: "",
        doctor_id: "",
        diagnosis: "",
        treatment: "",
        notes: "",

      });

    }

  }, [editingRecord, show]);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      !editingRecord &&
      (
        (role === "Super Admin" && !form.hospital_id) ||
        !form.patient_id ||
        !form.doctor_id
      )
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    if (
      !form.diagnosis ||
      !form.treatment ||
      !form.notes
    ) {
      toast.error("Please fill all fields");
      return;
    }

    try {

      setLoading(true);

      if (editingRecord) {

        await api.put(
          `/medical-records/${editingRecord.id}`,
          {
            diagnosis: form.diagnosis,
            treatment: form.treatment,
            notes: form.notes,
          }
        );

        toast.success(
          "Medical record updated successfully"
        );

      } else {

        await api.post("/medical-records", {

          hospital_id: Number(
            role === "Super Admin"
              ? form.hospital_id
              : hospitalId
          ),

          patient_id: Number(form.patient_id),

          doctor_id: Number(form.doctor_id),

          diagnosis: form.diagnosis,

          treatment: form.treatment,

          notes: form.notes,

        });

        toast.success(
          "Medical record created successfully"
        );

      }

      fetchRecords();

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
          {editingRecord
            ? "Update Medical Record"
            : "Create Medical Record"}
        </h2>

        <form onSubmit={handleSubmit}>

          {!editingRecord && role === "Super Admin" && (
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

          {!editingRecord && (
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
            name="diagnosis"
            placeholder="Diagnosis"
            value={form.diagnosis}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <input
            type="text"
            name="treatment"
            placeholder="Treatment"
            value={form.treatment}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <textarea
            name="notes"
            placeholder="Notes"
            value={form.notes}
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
                    role === "Super Admin"
                      ? ""
                      : hospitalId,

                  patient_id: "",
                  doctor_id: "",
                  diagnosis: "",
                  treatment: "",
                  notes: "",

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
                : editingRecord
                ? "Update Medical Record"
                : "Create Medical Record"}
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

export default CreateMedicalRecordModal;