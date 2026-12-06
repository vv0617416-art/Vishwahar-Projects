import { useEffect, useState } from "react";
import api from "../../services/api";

function Subscription() {
  const [plans, setPlans] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);

  // =====================================================
  // LOAD SUBSCRIPTION DATA
  // =====================================================

  useEffect(() => {
    fetchSubscriptionData();
  }, []);

  const fetchSubscriptionData = async () => {
    try {
      setLoading(true);

      // -----------------------------------------------
      // Get available plans
      // -----------------------------------------------

      const plansResponse = await api.get(
        "/subscriptions/available-plans"
      );

      setPlans(plansResponse.data);

      // -----------------------------------------------
      // Get current subscription
      // -----------------------------------------------

      try {
        const subscriptionResponse = await api.get(
          "/subscriptions/my-subscription"
        );

        setSubscription(
          subscriptionResponse.data
        );
      } catch (error) {
        // No active subscription
        setSubscription(null);
      }
    } catch (error) {
      console.log(
        "Subscription Load Error:",
        error
      );

      alert(
        error.response?.data?.detail ||
          "Failed to load subscription plans"
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // SUBSCRIBE WITH STRIPE
  // =====================================================

  const subscribe = async (planId) => {
    if (subscription) {
      alert(
        "You already have an active subscription."
      );
      return;
    }

    if (paymentLoading) {
      return;
    }

    const confirmed = window.confirm(
      "Do you want to subscribe to this plan?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setPaymentLoading(true);

      // IMPORTANT:
      // Backend expects:
      // {
      //   plan_id: number
      // }

      const response = await api.post(
        "/subscriptions/subscribe",
        {
          plan_id: planId,
        }
      );

      // -----------------------------------------------
      // Stripe Checkout URL
      // -----------------------------------------------

      const checkoutUrl =
        response.data.checkout_url;

      if (!checkoutUrl) {
        throw new Error(
          "Stripe checkout URL not received"
        );
      }

      // Redirect to Stripe
      window.location.href =
        checkoutUrl;
    } catch (error) {
      console.log(
        "Subscription Payment Error:",
        error
      );

      alert(
        error.response?.data?.detail ||
          "Unable to start Stripe payment"
      );

      setPaymentLoading(false);
    }
  };

  // =====================================================
  // CANCEL SUBSCRIPTION
  // =====================================================

  const cancelSubscription = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel your subscription?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.patch(
        "/subscriptions/cancel"
      );

      alert(
        "Subscription cancelled successfully."
      );

      await fetchSubscriptionData();
    } catch (error) {
      console.log(
        "Cancel Subscription Error:",
        error
      );

      alert(
        error.response?.data?.detail ||
          "Failed to cancel subscription"
      );
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div
        style={{
          padding: "40px",
          textAlign: "center",
        }}
      >
        <h2>
          Organizer Subscription
        </h2>

        <p>
          Loading subscription plans...
        </p>
      </div>
    );
  }

  // =====================================================
  // MAIN PAGE
  // =====================================================

  return (
    <div
      style={{
        width: "100%",
        paddingBottom: "40px",
      }}
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        style={{
          marginBottom: "30px",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: "32px",
            fontWeight: "700",
            color: "#111827",
          }}
        >
          Organizer Subscription
        </h1>

        <p
          style={{
            marginTop: "10px",
            color: "#6b7280",
            fontSize: "16px",
          }}
        >
          Choose a subscription plan to
          manage your events.
        </p>
      </div>

      {/* =================================================
          CURRENT SUBSCRIPTION
      ================================================= */}

      {subscription && (
        <div
          style={{
            marginBottom: "35px",
            padding: "25px",
            borderRadius: "12px",
            background: "#ffffff",
            border:
              "1px solid #dbeafe",
            boxShadow:
              "0 3px 10px rgba(0,0,0,0.06)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent:
                "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <h2
              style={{
                margin: 0,
                color: "#111827",
              }}
            >
              Current Subscription
            </h2>

            <span
              style={{
                padding:
                  "6px 14px",
                borderRadius: "20px",
                background:
                  "#dcfce7",
                color: "#166534",
                fontSize: "13px",
                fontWeight: "600",
              }}
            >
              {subscription.status}
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "20px",
            }}
          >
            <div>
              <p
                style={{
                  margin: 0,
                  color: "#6b7280",
                  fontSize: "13px",
                }}
              >
                Subscription ID
              </p>

              <strong>
                #{subscription.id}
              </strong>
            </div>

            <div>
              <p
                style={{
                  margin: 0,
                  color: "#6b7280",
                  fontSize: "13px",
                }}
              >
                Plan ID
              </p>

              <strong>
                #{subscription.plan_id}
              </strong>
            </div>

            <div>
              <p
                style={{
                  margin: 0,
                  color: "#6b7280",
                  fontSize: "13px",
                }}
              >
                Start Date
              </p>

              <strong>
                {new Date(
                  subscription.start_date
                ).toLocaleDateString()}
              </strong>
            </div>

            <div>
              <p
                style={{
                  margin: 0,
                  color: "#6b7280",
                  fontSize: "13px",
                }}
              >
                End Date
              </p>

              <strong>
                {new Date(
                  subscription.end_date
                ).toLocaleDateString()}
              </strong>
            </div>
          </div>

          <button
            onClick={
              cancelSubscription
            }
            style={{
              marginTop: "25px",
              padding:
                "11px 20px",
              border: "none",
              borderRadius: "7px",
              cursor: "pointer",
              background: "#dc3545",
              color: "#ffffff",
              fontWeight: "600",
            }}
          >
            Cancel Subscription
          </button>
        </div>
      )}

      {/* =================================================
          AVAILABLE PLANS
      ================================================= */}

      <h2
        style={{
          marginBottom: "20px",
          color: "#111827",
        }}
      >
        Available Plans
      </h2>

      {plans.length === 0 ? (
        <div
          style={{
            padding: "30px",
            textAlign: "center",
            background: "#ffffff",
            borderRadius: "12px",
            border:
              "1px solid #e5e7eb",
          }}
        >
          <p
            style={{
              color: "#6b7280",
            }}
          >
            No subscription plans
            available.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(280px, 320px))",
            gap: "25px",
          }}
        >
          {plans.map((plan) => (
            <div
              key={plan.id}
              style={{
                padding: "25px",
                borderRadius: "12px",
                background: "#ffffff",
                border:
                  "1px solid #e5e7eb",
                boxShadow:
                  "0 3px 10px rgba(0,0,0,0.06)",
              }}
            >
              {/* Plan Name */}

              <h2
                style={{
                  marginTop: 0,
                  marginBottom:
                    "10px",
                  color: "#111827",
                }}
              >
                {plan.name}
              </h2>

              {/* Description */}

              <p
                style={{
                  minHeight: "48px",
                  color: "#6b7280",
                  lineHeight: "1.5",
                }}
              >
                {plan.description ||
                  "Subscription plan"}
              </p>

              {/* Price */}

              <div
                style={{
                  marginTop:
                    "20px",
                  marginBottom:
                    "20px",
                }}
              >
                <span
                  style={{
                    fontSize: "32px",
                    fontWeight:
                      "700",
                    color: "#111827",
                  }}
                >
                  ₹{plan.price}
                </span>
              </div>

              {/* Duration */}

              <div
                style={{
                  marginBottom:
                    "12px",
                  color: "#4b5563",
                }}
              >
                <strong>
                  Duration:
                </strong>{" "}
                {plan.duration_days}{" "}
                days
              </div>

              {/* Maximum Events */}

              <div
                style={{
                  marginBottom:
                    "12px",
                  color: "#4b5563",
                }}
              >
                <strong>
                  Maximum Events:
                </strong>{" "}
                {plan.max_events}
              </div>

              {/* Status */}

              <div
                style={{
                  marginBottom:
                    "20px",
                  color: "#4b5563",
                }}
              >
                <strong>
                  Status:
                </strong>{" "}
                {plan.status}
              </div>

              {/* Subscribe Button */}

              <button
                onClick={() =>
                  subscribe(
                    plan.id
                  )
                }
                disabled={
                  !!subscription ||
                  paymentLoading
                }
                style={{
                  width: "100%",
                  padding: "12px",
                  border: "none",
                  borderRadius: "7px",
                  cursor:
                    subscription ||
                    paymentLoading
                      ? "not-allowed"
                      : "pointer",
                  background:
                    subscription ||
                    paymentLoading
                      ? "#9ca3af"
                      : "#2563eb",
                  color:
                    "#ffffff",
                  fontSize:
                    "15px",
                  fontWeight:
                    "600",
                }}
              >
                {paymentLoading
                  ? "Redirecting to Stripe..."
                  : subscription
                  ? "Already Subscribed"
                  : "Subscribe & Pay"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Subscription;