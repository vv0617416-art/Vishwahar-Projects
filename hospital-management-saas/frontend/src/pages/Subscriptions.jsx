import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import api from "../services/api";
import CreateSubscriptionModal from "../components/CreateSubscriptionModal";

function Subscriptions() {

  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState(null);

  const fetchSubscriptions = async () => {

    try {

      setLoading(true);

      const res = await api.get("/subscriptions");

      setSubscriptions(res.data);

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to load subscriptions"
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleEdit = (subscription) => {
    setEditingSubscription(subscription);
    setShowCreateModal(true);
  };

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this subscription?"
    );

    if (!confirmDelete) return;

    try {

      await api.delete(`/subscriptions/${id}`);

      toast.success(
        "Subscription deleted successfully"
      );

      fetchSubscriptions();

    } catch (err) {

      toast.error(
        err.response?.data?.detail ||
        "Failed to delete subscription"
      );

    }

  };

  const handleClose = () => {
    setEditingSubscription(null);
    setShowCreateModal(false);
  };

  const filteredSubscriptions = subscriptions.filter(
    (subscription) =>
      subscription.plan_name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      subscription.status
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >

        <h2>Subscriptions</h2>

        <button
          onClick={() => {
            setEditingSubscription(null);
            setShowCreateModal(true);
          }}
          style={{
            padding: "10px 18px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          + Add Subscription
        </button>

      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "20px",
        }}
      >

        <input
          type="text"
          placeholder="Search subscription..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          style={{
            width: "300px",
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "8px",
          }}
        />

        <button
          onClick={fetchSubscriptions}
          style={{
            background: "#16a34a",
            color: "#fff",
            border: "none",
            padding: "10px 18px",
            borderRadius: "8px",
            cursor: "pointer",
          }}
        >
          Refresh
        </button>

      </div>

      <table
        border="1"
        cellPadding="10"
        width="100%"
        style={{
          borderCollapse: "collapse",
          background: "#fff",
        }}
      >

        <thead>

          <tr>
            <th>#</th>
            <th>Plan Name</th>
            <th>Price</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>

        </thead>

        <tbody>

          {loading ? (

            <tr>
              <td
                colSpan="7"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                Loading...
              </td>
            </tr>

          ) : filteredSubscriptions.length > 0 ? (

            filteredSubscriptions.map(
              (subscription, index) => (

                <tr key={subscription.id}>

                  <td
                    style={{
                      textAlign: "center",
                    }}
                  >
                    {index + 1}
                  </td>

                  <td
                    style={{
                      textAlign: "center",
                    }}
                  >
                    {subscription.plan_name}
                  </td>

                  <td
                    style={{
                      textAlign: "center",
                    }}
                  >
                    ₹{subscription.price}
                  </td>

                  <td
                    style={{
                      textAlign: "center",
                    }}
                  >
                    {subscription.start_date}
                  </td>

                  <td
                    style={{
                      textAlign: "center",
                    }}
                  >
                    {subscription.end_date}
                  </td>

                  <td
                    style={{
                      textAlign: "center",
                      color:
                        subscription.status === "Active"
                          ? "green"
                          : subscription.status === "Expired"
                          ? "red"
                          : "orange",
                      fontWeight: "bold",
                    }}
                  >
                    {subscription.status}
                  </td>

                  <td
                    style={{
                      textAlign: "center",
                    }}
                  >
                    <button
                      onClick={() =>
                        handleEdit(subscription)
                      }
                      style={{
                        background: "orange",
                        color: "#fff",
                        border: "none",
                        padding: "6px 12px",
                        marginRight: "10px",
                        borderRadius: "5px",
                        cursor: "pointer",
                      }}
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        handleDelete(subscription.id)
                      }
                      style={{
                        background: "red",
                        color: "#fff",
                        border: "none",
                        padding: "6px 12px",
                        borderRadius: "5px",
                        cursor: "pointer",
                      }}
                    >
                      Delete
                    </button>
                  </td>

                </tr>

              )
            )

          ) : (

            <tr>
              <td
                colSpan="7"
                style={{
                  textAlign: "center",
                  padding: "20px",
                }}
              >
                No subscriptions found
              </td>
            </tr>

          )}

        </tbody>

      </table>

      <CreateSubscriptionModal
        show={showCreateModal}
        onClose={handleClose}
        fetchSubscriptions={fetchSubscriptions}
        editingSubscription={editingSubscription}
      />

    </div>
  );
}

export default Subscriptions;