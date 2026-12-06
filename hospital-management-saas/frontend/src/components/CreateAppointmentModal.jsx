import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function CreateAppointmentModal({
  show,
  onClose,
  fetchAppointments,
  editingAppointment,
}) {

  const role = localStorage.getItem("role");
  const hospitalId = localStorage.getItem("hospital_id");
  const patientId = localStorage.getItem("patient_id");

  const [loading, setLoading] = useState(false);

  const [hospitals, setHospitals] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [form, setForm] = useState({
    hospital_id: "",
    patient_id: "",
    doctor_id: "",
    appointment_date: "",
    appointment_time: "",
    status: "",
  });

  const fetchDropdowns = async () => {

    try {

      if (role === "Super Admin") {

        const [
          hospitalsRes,
          patientsRes,
          doctorsRes,
        ] = await Promise.all([
          api.get("/hospitals"),
          api.get("/patients"),
          api.get("/doctors"),
        ]);

        setHospitals(hospitalsRes.data);
        setPatients(patientsRes.data);
        setDoctors(doctorsRes.data);

      }

      else if (role === "Patient") {

        const doctorsRes = await api.get("/doctors");
        setDoctors(doctorsRes.data);

      }

      else {

        const [
          patientsRes,
          doctorsRes,
        ] = await Promise.all([
          api.get("/patients"),
          api.get("/doctors"),
        ]);

        setPatients(patientsRes.data);
        setDoctors(doctorsRes.data);

      }

    } catch (err) {

      console.log(err.response?.data);
      toast.error("Failed to load dropdown data");

    }

  };

  useEffect(() => {

    if (show) {
      fetchDropdowns();
    }

    if (editingAppointment) {

      setForm({
        hospital_id: editingAppointment.hospital_id || "",
        patient_id: editingAppointment.patient_id || "",
        doctor_id: editingAppointment.doctor_id || "",
        appointment_date:
          editingAppointment.appointment_date || "",
        appointment_time:
          editingAppointment.appointment_time || "",
        status: editingAppointment.status || "",
      });

    } else {

      setForm({

        hospital_id:
          role === "Hospital Admin" ||
          role === "Receptionist" ||
          role === "Patient"
            ? hospitalId
            : "",

        patient_id:
          role === "Patient"
            ? patientId
            : "",

        doctor_id: "",
        appointment_date: "",
        appointment_time: "",
        status: "",

      });

    }

  }, [editingAppointment, show]);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      !editingAppointment &&
      (
        (role === "Super Admin" &&
          !form.hospital_id) ||

        (role !== "Patient" &&
          !form.patient_id) ||

        !form.doctor_id
      )
    ) {
      toast.error(
        "Please fill all required fields"
      );
      return;
    }

    try {

      setLoading(true);

      if (editingAppointment) {

        await api.put(
          `/appointments/${editingAppointment.id}`,
          {

            doctor_id: Number(
              form.doctor_id
            ),

            appointment_date:
              form.appointment_date,

            appointment_time:
              form.appointment_time,

            status:
              form.status,

          }
        );

        toast.success(
          "Appointment updated successfully"
        );

      } else {

        if (role === "Patient") {

          await api.post(
            "/appointments/book",
            {

              hospital_id: Number(
                hospitalId
              ),

              doctor_id: Number(
                form.doctor_id
              ),

              appointment_date:
                form.appointment_date,

              appointment_time:
                form.appointment_time,

            }
          );

        }

        else {

          await api.post(
            "/appointments",
            {

              hospital_id: Number(
                role === "Hospital Admin" ||
                role === "Receptionist"
                  ? hospitalId
                  : form.hospital_id
              ),

              patient_id: Number(
                form.patient_id
              ),

              doctor_id: Number(
                form.doctor_id
              ),

              appointment_date:
                form.appointment_date,

              appointment_time:
                form.appointment_time,

              status:
                form.status,

            }
          );

        }

        toast.success(
          "Appointment created successfully"
        );

      }

      fetchAppointments();

      onClose();

    } catch (err) {

      console.log(
        JSON.stringify(
          err.response?.data,
          null,
          2
        )
      );

      console.log(
        JSON.stringify(
          form,
          null,
          2
        )
      );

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
          {editingAppointment
            ? "Update Appointment"
            : "Create Appointment"}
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

          {role !== "Patient" && (
            <select
              name="patient_id"
              value={form.patient_id}
              onChange={handleChange}
              required={!editingAppointment}
              disabled={editingAppointment}
              style={inputStyle}
            >
              <option value="">
                Select Patient
              </option>

              {patients
                .filter((patient) =>
                  role === "Hospital Admin"
                    ? patient.hospital_id === Number(hospitalId)
                    : form.hospital_id
                    ? patient.hospital_id === Number(form.hospital_id)
                    : true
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
          )}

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
                role === "Hospital Admin"
                  ? doctor.hospital_id === Number(hospitalId)
                  : form.hospital_id
                  ? doctor.hospital_id === Number(form.hospital_id)
                  : true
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

          <input
            type="date"
            name="appointment_date"
            value={form.appointment_date}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <input
            type="time"
            name="appointment_time"
            value={form.appointment_time}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          {role !== "Patient" && (
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              required
              style={inputStyle}
            >
              <option value="">
                Select Status
              </option>

              <option value="Scheduled">
                Scheduled
              </option>

              <option value="Confirmed">
                Confirmed
              </option>

              <option value="Completed">
                Completed
              </option>

              <option value="Cancelled">
                Cancelled
              </option>
            </select>
          )}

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
                  patient_id: "",
                  doctor_id: "",
                  appointment_date: "",
                  appointment_time: "",
                  status: "",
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
                : editingAppointment
                ? "Update Appointment"
                : "Create Appointment"}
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

export default CreateAppointmentModal;