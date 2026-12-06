import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function CreateInvoiceModal({
  show,
  onClose,
  fetchInvoices,
  editingInvoice,
}) {

  const role = localStorage.getItem("role");

  const hospitalId = localStorage.getItem("hospital_id");

  const [loading, setLoading] = useState(false);

  const [hospitals, setHospitals] = useState([]);
  const [patients, setPatients] = useState([]);

  const [form, setForm] = useState({
    hospital_id: "",
    patient_id: "",
    total_amount: "",
    payment_status: "",
  });

  const fetchDropdowns = async () => {

    try {

      const requests = [
        api.get("/patients"),
      ];

      if (role === "Super Admin") {
        requests.unshift(api.get("/hospitals"));
      }

      const responses = await Promise.all(requests);

      if (role === "Super Admin") {
        setHospitals(responses[0].data);
        setPatients(responses[1].data);
      } else {
        setPatients(responses[0].data);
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

    if (editingInvoice) {

      setForm({
        hospital_id: editingInvoice.hospital_id || "",
        patient_id: editingInvoice.patient_id || "",
        total_amount: editingInvoice.total_amount || "",
        payment_status: editingInvoice.payment_status || "",
      });

    } else {

      setForm({

        hospital_id:
          role === "Super Admin"
            ? ""
            : hospitalId,

        patient_id: "",
        total_amount: "",
        payment_status: "",

      });

    }

  }, [editingInvoice, show]);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      !editingInvoice &&
      role === "Super Admin" &&
      !form.hospital_id
    ) {
      toast.error("Please select hospital");
      return;
    }

    if (
      !form.patient_id ||
      !form.total_amount ||
      !form.payment_status
    ) {
      toast.error("Please fill all fields");
      return;
    }

    try {

      setLoading(true);

      if (editingInvoice) {

        await api.put(
          `/invoices/${editingInvoice.id}`,
          {
            total_amount: Number(form.total_amount),
            payment_status: form.payment_status,
          }
        );

        toast.success(
          "Invoice updated successfully"
        );

      } else {

        await api.post("/invoices", {

          hospital_id: Number(
            role === "Super Admin"
              ? form.hospital_id
              : hospitalId
          ),

          patient_id: Number(form.patient_id),

          total_amount: Number(form.total_amount),

          payment_status: form.payment_status,

        });

        toast.success(
          "Invoice created successfully"
        );

      }

      fetchInvoices();

      setForm({

        hospital_id:
          role === "Super Admin"
            ? ""
            : hospitalId,

        patient_id: "",
        total_amount: "",
        payment_status: "",

      });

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
          {editingInvoice
            ? "Update Invoice"
            : "Create Invoice"}
        </h2>

        <form onSubmit={handleSubmit}>

          {!editingInvoice && role === "Super Admin" && (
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

          {!editingInvoice && (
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

              {patients.map((patient) => (
                <option
                  key={patient.id}
                  value={patient.id}
                >
                  {patient.full_name}
                </option>
              ))}
            </select>
          )}

          <input
            type="number"
            name="total_amount"
            placeholder="Total Amount"
            value={form.total_amount}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <select
            name="payment_status"
            value={form.payment_status}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="">
              Select Payment Status
            </option>

            <option value="Pending">
              Pending
            </option>

            <option value="Paid">
              Paid
            </option>

            <option value="Failed">
              Failed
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
                    role === "Super Admin"
                      ? ""
                      : hospitalId,
                  patient_id: "",
                  total_amount: "",
                  payment_status: "",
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
                : editingInvoice
                ? "Update Invoice"
                : "Create Invoice"}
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

export default CreateInvoiceModal;