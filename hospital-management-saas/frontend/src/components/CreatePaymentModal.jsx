import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function CreatePaymentModal({
  show,
  onClose,
  fetchPayments,
}) {

  const role = localStorage.getItem("role");
  const hospitalId = localStorage.getItem("hospital_id");

  const [loading, setLoading] = useState(false);

  const [hospitals, setHospitals] = useState([]);
  const [invoices, setInvoices] = useState([]);

  const [form, setForm] = useState({
    hospital_id:
      role === "Patient"
        ? hospitalId
        : "",
    invoice_id: "",
    amount: "",
  });

  const fetchDropdowns = async () => {

    try {

      const requests = [];

      if (role !== "Patient") {
        requests.push(
          api.get("/hospitals")
        );
      }

      requests.push(
        api.get("/invoices")
      );

      const responses = await Promise.all(
        requests
      );

      if (role !== "Patient") {

        setHospitals(
          responses[0].data
        );

        setInvoices(
          responses[1].data
        );

      } else {

        setInvoices(
          responses[0].data
        );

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

      setForm({

        hospital_id:
          role === "Patient"
            ? hospitalId
            : "",

        invoice_id: "",

        amount: "",

      });

    }

  }, [show]);

  const handleChange = (e) => {

    const {
      name,
      value,
    } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "invoice_id") {

      const invoice = invoices.find(
        (i) => i.id === Number(value)
      );

      if (invoice) {

        setForm((prev) => ({

          ...prev,

          invoice_id: value,

          amount: invoice.total_amount,

        }));

      }

    }

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      (role !== "Patient" && !form.hospital_id) ||
      !form.invoice_id
    ) {
      toast.error("Please fill all fields");
      return;
    }

    try {

      setLoading(true);

      // ==========================
      // Create Payment Intent
      // ==========================

      const res = await api.post(
        "/payments/create-payment-intent",
        {

          hospital_id: Number(
            role === "Patient"
              ? hospitalId
              : form.hospital_id
          ),

          invoice_id: Number(
            form.invoice_id
          ),

          amount: Number(
            form.amount
          ),

        }
      );

      // ==========================
      // Confirm Payment
      // ==========================

      await api.post(
        `/payments/confirm/${res.data.id}`
      );

      toast.success(
        "Payment Successful"
      );

      fetchPayments();

      onClose();

    } catch (err) {

      toast.error(

        err.response?.data?.detail ||

        "Payment failed"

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
          Make Payment
        </h2>

        <form onSubmit={handleSubmit}>

          {role !== "Patient" && (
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

          <select
            name="invoice_id"
            value={form.invoice_id}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="">
              Select Invoice
            </option>

            {invoices
              .filter((invoice) =>
                role === "Patient"
                  ? invoice.hospital_id === Number(hospitalId)
                  : form.hospital_id
                  ? invoice.hospital_id === Number(form.hospital_id)
                  : true
              )
              .map((invoice) => (
                <option
                  key={invoice.id}
                  value={invoice.id}
                >
                  Invoice #{invoice.id} - ₹{invoice.total_amount}
                </option>
              ))}
          </select>

          <input
            type="number"
            name="amount"
            value={form.amount}
            readOnly
            placeholder="Amount"
            style={{
              ...inputStyle,
              background: "#f3f4f6",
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
                    role === "Patient"
                      ? hospitalId
                      : "",

                  invoice_id: "",

                  amount: "",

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
                ? "Processing..."
                : "Pay Now"}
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

export default CreatePaymentModal;