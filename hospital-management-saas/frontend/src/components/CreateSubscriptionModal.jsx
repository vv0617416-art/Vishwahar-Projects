import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";

function CreateSubscriptionModal({
  show,
  onClose,
  fetchSubscriptions,
  editingSubscription,
}) {

  const [loading, setLoading] = useState(false);

  const [hospitals, setHospitals] = useState([]);

  const [form, setForm] = useState({
    hospital_id: "",
    plan_name: "",
    price: "",
    start_date: "",
    end_date: "",
    status: "",
  });

  const fetchHospitals = async () => {

    try {

      const res = await api.get("/hospitals");

      setHospitals(res.data);

    } catch {

      toast.error(
        "Failed to load hospitals"
      );

    }

  };

  useEffect(() => {

    if (show) {
      fetchHospitals();
    }

    if (editingSubscription) {

      setForm({
        hospital_id: editingSubscription.hospital_id || "",
        plan_name: editingSubscription.plan_name || "",
        price: editingSubscription.price || "",
        start_date: editingSubscription.start_date || "",
        end_date: editingSubscription.end_date || "",
        status: editingSubscription.status || "",
      });

    } else {

      setForm({
        hospital_id: "",
        plan_name: "",
        price: "",
        start_date: "",
        end_date: "",
        status: "",
      });

    }

  }, [editingSubscription, show]);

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

      if (editingSubscription) {

        await api.put(
          `/subscriptions/${editingSubscription.id}`,
          {
            plan_name: form.plan_name,
            price: Number(form.price),
            start_date: form.start_date,
            end_date: form.end_date,
            status: form.status,
          }
        );

        toast.success(
          "Subscription updated successfully"
        );

      } else {

        await api.post("/subscriptions", {
          hospital_id: Number(form.hospital_id),
          plan_name: form.plan_name,
          price: Number(form.price),
          start_date: form.start_date,
          end_date: form.end_date,
          status: form.status,
        });

        toast.success(
          "Subscription created successfully"
        );

      }

      fetchSubscriptions();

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
          {editingSubscription
            ? "Update Subscription"
            : "Create Subscription"}
        </h2>

        <form onSubmit={handleSubmit}>

          {!editingSubscription && (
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
                  {hospital.name}
                </option>
              ))}
            </select>
          )}

          <select
            name="plan_name"
            value={form.plan_name}
            onChange={handleChange}
            required
            style={inputStyle}
          >
            <option value="">
              Select Plan
            </option>

            <option value="Basic">
              Basic
            </option>

            <option value="Standard">
              Standard
            </option>

            <option value="Premium">
              Premium
            </option>

            <option value="Enterprise">
              Enterprise
            </option>
          </select>

          <input
            type="number"
            name="price"
            placeholder="Price"
            value={form.price}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <input
            type="date"
            name="start_date"
            value={form.start_date}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <input
            type="date"
            name="end_date"
            value={form.end_date}
            onChange={handleChange}
            required
            style={inputStyle}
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

            <option value="Active">
              Active
            </option>

            <option value="Expired">
              Expired
            </option>

            <option value="Cancelled">
              Cancelled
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
                  hospital_id: "",
                  plan_name: "",
                  price: "",
                  start_date: "",
                  end_date: "",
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
                : editingSubscription
                ? "Update Subscription"
                : "Create Subscription"}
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

export default CreateSubscriptionModal;