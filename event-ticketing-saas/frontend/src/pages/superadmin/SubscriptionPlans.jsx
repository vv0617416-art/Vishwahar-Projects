import { useEffect, useState } from "react";
import api from "../../services/api";

function SubscriptionPlans() {
  const [plans, setPlans] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    duration_days: 30,
    max_events: 5,
    status: "active",
    is_active: true,
  });

  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchPlans();
  }, []);

  // =========================================
  // FETCH PLANS
  // =========================================

  const fetchPlans = async () => {
    try {
      const response = await api.get(
        "/subscriptions/plans"
      );

      setPlans(response.data);
    } catch (error) {
      console.log("Plans Error:", error);

      alert(
        error.response?.data?.detail ||
          "Failed to load subscription plans"
      );
    }
  };

  // =========================================
  // HANDLE INPUT
  // =========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // =========================================
  // CREATE PLAN
  // =========================================

  const createPlan = async (e) => {
    e.preventDefault();

    try {
      await api.post(
        "/subscriptions/plans",
        {
          name: formData.name,
          description: formData.description,
          price: Number(formData.price),
          duration_days: Number(
            formData.duration_days
          ),
          max_events: Number(
            formData.max_events
          ),
          status: formData.status,
          is_active:
            formData.status === "active",
        }
      );

      alert(
        "Subscription Plan Created Successfully"
      );

      resetForm();
      fetchPlans();
    } catch (error) {
      console.log(
        "Create Plan Error:",
        error
      );

      alert(
        error.response?.data?.detail ||
          "Failed to create subscription plan"
      );
    }
  };

  // =========================================
  // RESET FORM
  // =========================================

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      duration_days: 30,
      max_events: 5,
      status: "active",
      is_active: true,
    });

    setEditingId(null);
  };

  // =========================================
  // EDIT PLAN
  // =========================================

  const editPlan = (plan) => {
    setEditingId(plan.id);

    setFormData({
      name: plan.name,
      description: plan.description || "",
      price: plan.price,
      duration_days: plan.duration_days,
      max_events: plan.max_events,
      status: plan.status,
      is_active: plan.is_active,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================================
  // DELETE PLAN
  // =========================================

  const deletePlan = async (id) => {
    alert(
      "Delete API is not available in the current backend."
    );
  };

  return (
    <div>
      {/* =====================================
          HEADER
      ====================================== */}

      <div
        style={{
          marginBottom: "25px",
        }}
      >
        <h1>Subscription Plans</h1>

        <p>
          Create and manage organizer
          subscription plans.
        </p>
      </div>

      {/* =====================================
          CREATE PLAN FORM
      ====================================== */}

      <div
        style={{
          background: "#ffffff",
          padding: "25px",
          borderRadius: "12px",
          border: "1px solid #e5e7eb",
          boxShadow:
            "0 4px 12px rgba(0,0,0,0.05)",
          marginBottom: "30px",
          maxWidth: "700px",
        }}
      >
        <h2>
          {editingId
            ? "Edit Subscription Plan"
            : "Create Subscription Plan"}
        </h2>

        <form onSubmit={createPlan}>
          {/* Plan Name */}

          <div
            style={{
              marginBottom: "15px",
            }}
          >
            <label>Plan Name</label>

            <input
              type="text"
              name="name"
              placeholder="Example: Basic"
              value={formData.name}
              onChange={handleChange}
              required
              style={{
                display: "block",
                width: "100%",
                padding: "10px",
                marginTop: "6px",
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* Description */}

          <div
            style={{
              marginBottom: "15px",
            }}
          >
            <label>Description</label>

            <textarea
              name="description"
              placeholder="Describe this subscription plan"
              value={
                formData.description
              }
              onChange={handleChange}
              rows="4"
              style={{
                display: "block",
                width: "100%",
                padding: "10px",
                marginTop: "6px",
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* Price */}

          <div
            style={{
              marginBottom: "15px",
            }}
          >
            <label>Price (₹)</label>

            <input
              type="number"
              name="price"
              placeholder="999"
              min="0"
              value={formData.price}
              onChange={handleChange}
              required
              style={{
                display: "block",
                width: "100%",
                padding: "10px",
                marginTop: "6px",
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* Duration */}

          <div
            style={{
              marginBottom: "15px",
            }}
          >
            <label>
              Duration (Days)
            </label>

            <input
              type="number"
              name="duration_days"
              min="1"
              value={
                formData.duration_days
              }
              onChange={handleChange}
              required
              style={{
                display: "block",
                width: "100%",
                padding: "10px",
                marginTop: "6px",
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* Maximum Events */}

          <div
            style={{
              marginBottom: "15px",
            }}
          >
            <label>
              Maximum Events
            </label>

            <input
              type="number"
              name="max_events"
              min="1"
              value={
                formData.max_events
              }
              onChange={handleChange}
              required
              style={{
                display: "block",
                width: "100%",
                padding: "10px",
                marginTop: "6px",
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* Status */}

          <div
            style={{
              marginBottom: "20px",
            }}
          >
            <label>Status</label>

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              style={{
                display: "block",
                width: "100%",
                padding: "10px",
                marginTop: "6px",
              }}
            >
              <option value="active">
                Active
              </option>

              <option value="inactive">
                Inactive
              </option>
            </select>
          </div>

          {/* Buttons */}

          <button
            type="submit"
            style={{
              padding: "10px 20px",
              border: "none",
              borderRadius: "7px",
              background: "#2563eb",
              color: "white",
              cursor: "pointer",
            }}
          >
            {editingId
              ? "Update Plan"
              : "Create Plan"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              style={{
                marginLeft: "10px",
                padding: "10px 20px",
                border: "none",
                borderRadius: "7px",
                background: "#6b7280",
                color: "white",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      {/* =====================================
          PLAN LIST
      ====================================== */}

      <div>
        <h2>Available Subscription Plans</h2>

        {plans.length === 0 ? (
          <p>
            No subscription plans found.
          </p>
        ) : (
          <table
            border="1"
            cellPadding="10"
            cellSpacing="0"
            style={{
              width: "100%",
              borderCollapse:
                "collapse",
              background: "#ffffff",
            }}
          >
            <thead>
              <tr>
                <th>ID</th>
                <th>Plan</th>
                <th>Description</th>
                <th>Price</th>
                <th>Duration</th>
                <th>Max Events</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {plans.map((plan) => (
                <tr key={plan.id}>
                  <td>{plan.id}</td>

                  <td>
                    <strong>
                      {plan.name}
                    </strong>
                  </td>

                  <td>
                    {plan.description ||
                      "-"}
                  </td>

                  <td>
                    ₹{plan.price}
                  </td>

                  <td>
                    {plan.duration_days}{" "}
                    days
                  </td>

                  <td>
                    {plan.max_events}
                  </td>

                  <td>
                    <span
                      style={{
                        padding:
                          "5px 10px",
                        borderRadius:
                          "20px",
                        background:
                          plan.status ===
                          "active"
                            ? "#dcfce7"
                            : "#fee2e2",
                        color:
                          plan.status ===
                          "active"
                            ? "#166534"
                            : "#991b1b",
                        fontSize:
                          "12px",
                        fontWeight:
                          "600",
                      }}
                    >
                      {plan.status}
                    </span>
                  </td>

                  <td>
                    <button
                      onClick={() =>
                        editPlan(plan)
                      }
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        deletePlan(
                          plan.id
                        )
                      }
                      style={{
                        marginLeft: "8px",
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default SubscriptionPlans;