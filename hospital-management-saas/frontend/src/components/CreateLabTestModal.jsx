import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function CreateLabTestModal({
  show,
  onClose,
  fetchLabTests,
  editingLabTest,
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
    test_name: "",
    test_result: "",
    status: "",
  });

  const fetchDropdowns = async () => {

    try {

      if (role === "Super Admin") {

        const [
          hospitalRes,
          patientRes,
          doctorRes,
        ] = await Promise.all([
          api.get("/hospitals"),
          api.get("/patients"),
          api.get("/doctors"),
        ]);

        setHospitals(hospitalRes.data);
        setPatients(patientRes.data);
        setDoctors(doctorRes.data);

      } else {

        const [
          patientRes,
          doctorRes,
        ] = await Promise.all([
          api.get("/patients"),
          api.get("/doctors"),
        ]);

        setPatients(patientRes.data);
        setDoctors(doctorRes.data);

      }

    } catch (err) {

      console.log(err.response?.data);

      toast.error(
        "Failed to load dropdown data"
      );

    }

  };

  useEffect(() => {

    if (show) {
      fetchDropdowns();
    }

    if (editingLabTest) {

      setForm({
        hospital_id:
          editingLabTest.hospital_id || "",
        patient_id:
          editingLabTest.patient_id || "",
        doctor_id:
          editingLabTest.doctor_id || "",
        test_name:
          editingLabTest.test_name || "",
        test_result:
          editingLabTest.test_result || "",
        status:
          editingLabTest.status || "",
      });

    } else {

      setForm({

        hospital_id:
          role === "Doctor" ||
          role === "Lab Technician"
            ? hospitalId
            : "",

        patient_id: "",
        doctor_id: "",
        test_name: "",
        test_result: "",
        status: "",

      });

    }

  }, [editingLabTest, show]);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      !editingLabTest &&
      (
        (role === "Super Admin" &&
          !form.hospital_id) ||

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
      !form.test_name ||
      !form.test_result ||
      !form.status
    ) {

      toast.error(
        "Please fill all fields"
      );

      return;

    }

    try {

      setLoading(true);

      if (editingLabTest) {

        await api.put(
          `/lab-tests/${editingLabTest.id}`,
          {

            test_name:
              form.test_name,

            test_result:
              form.test_result,

            status:
              form.status,

          }
        );

        toast.success(
          "Lab Test updated successfully"
        );

      } else {

        await api.post(
          "/lab-tests",
          {

            hospital_id: Number(

              role === "Doctor" ||
              role === "Lab Technician"

                ? hospitalId

                : form.hospital_id

            ),

            patient_id: Number(
              form.patient_id
            ),

            doctor_id: Number(
              form.doctor_id
            ),

            test_name:
              form.test_name,

            test_result:
              form.test_result,

            status:
              form.status,

          }
        );

        toast.success(
          "Lab Test created successfully"
        );

      }

      fetchLabTests();

      onClose();

    } catch (err) {

      console.log(
        err.response?.data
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
          {editingLabTest
            ? "Update Lab Test"
            : "Create Lab Test"}
        </h2>

        <form onSubmit={handleSubmit}>

          {role === "Super Admin" && !editingLabTest && (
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

          {!editingLabTest && (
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
            name="test_name"
            placeholder="Test Name"
            value={form.test_name}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <textarea
            name="test_result"
            placeholder="Test Result"
            value={form.test_result}
            onChange={handleChange}
            rows="4"
            required
            style={{
              ...inputStyle,
              resize: "vertical",
            }}
          />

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

            <option value="Pending">
              Pending
            </option>

            <option value="Completed">
              Completed
            </option>

            <option value="Positive">
              Positive
            </option>

            <option value="Negative">
              Negative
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

                setForm({

                  hospital_id:
                    role === "Doctor" ||
                    role === "Lab Technician"
                      ? hospitalId
                      : "",

                  patient_id: "",
                  doctor_id: "",
                  test_name: "",
                  test_result: "",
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
                : editingLabTest
                ? "Update Lab Test"
                : "Create Lab Test"}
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

export default CreateLabTestModal;