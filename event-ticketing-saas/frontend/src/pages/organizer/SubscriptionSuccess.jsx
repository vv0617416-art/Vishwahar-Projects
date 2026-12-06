import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../../services/api";

function SubscriptionSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    const sessionId =
      searchParams.get("session_id");

    if (!sessionId) {
      setMessage(
        "Stripe session ID not found."
      );
      setLoading(false);
      return;
    }

    try {
      const response = await api.post(
        `/subscriptions/verify-payment?session_id=${sessionId}`
      );

      setSuccess(true);

      setMessage(
        response.data.message ||
          "Payment successful and subscription activated."
      );
    } catch (error) {
      console.log(
        "Payment Verification Error:",
        error
      );

      setSuccess(false);

      setMessage(
        error.response?.data?.detail ||
          "Payment verification failed."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: "70vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            textAlign: "center",
            background: "#ffffff",
            padding: "40px",
            borderRadius: "12px",
            boxShadow:
              "0 4px 15px rgba(0,0,0,0.08)",
          }}
        >
          <h1>
            Verifying Payment...
          </h1>

          <p>
            Please wait while we verify
            your Stripe payment.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "70vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: "450px",
          maxWidth: "90%",
          textAlign: "center",
          background: "#ffffff",
          padding: "40px",
          borderRadius: "15px",
          boxShadow:
            "0 4px 20px rgba(0,0,0,0.08)",
        }}
      >
        {success ? (
          <>
            <div
              style={{
                fontSize: "60px",
                marginBottom: "15px",
              }}
            >
              ✅
            </div>

            <h1
              style={{
                color: "#15803d",
              }}
            >
              Payment Successful
            </h1>

            <p
              style={{
                color: "#6b7280",
                marginTop: "15px",
              }}
            >
              {message}
            </p>

            <button
              onClick={() =>
                navigate("/subscription")
              }
              style={{
                marginTop: "25px",
                padding: "12px 25px",
                border: "none",
                borderRadius: "7px",
                background: "#2563eb",
                color: "#ffffff",
                cursor: "pointer",
                fontWeight: "600",
              }}
            >
              View Subscription
            </button>
          </>
        ) : (
          <>
            <div
              style={{
                fontSize: "60px",
                marginBottom: "15px",
              }}
            >
              ❌
            </div>

            <h1
              style={{
                color: "#dc2626",
              }}
            >
              Payment Verification Failed
            </h1>

            <p
              style={{
                color: "#6b7280",
                marginTop: "15px",
              }}
            >
              {message}
            </p>

            <button
              onClick={() =>
                navigate("/subscription")
              }
              style={{
                marginTop: "25px",
                padding: "12px 25px",
                border: "none",
                borderRadius: "7px",
                background: "#2563eb",
                color: "#ffffff",
                cursor: "pointer",
                fontWeight: "600",
              }}
            >
              Back to Subscription
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default SubscriptionSuccess;