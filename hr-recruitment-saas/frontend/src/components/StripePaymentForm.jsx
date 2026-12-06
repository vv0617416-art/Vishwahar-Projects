import { useState } from "react";

import {
  CardElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";

import api from "../api/axios";

function StripePaymentForm({
  onClose,
  onPaymentSuccess,
}) {
  const stripe = useStripe();
  const elements = useElements();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePayment = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      // ==========================================
      // STEP 1: CREATE PAYMENT INTENT IN BACKEND
      // ==========================================

      const createResponse = await api.post(
        "/payments/create-intent",
        {
          plan: "pro",
        }
      );

      const {
        client_secret,
        payment_intent_id,
      } = createResponse.data;

      // ==========================================
      // STEP 2: GET STRIPE CARD ELEMENT
      // ==========================================

      const cardElement = elements.getElement(
        CardElement
      );

      if (!cardElement) {
        throw new Error(
          "Card element not found"
        );
      }

      // ==========================================
      // STEP 3: CONFIRM CARD PAYMENT WITH STRIPE
      // ==========================================

      const {
        error: stripeError,
        paymentIntent,
      } = await stripe.confirmCardPayment(
        client_secret,
        {
          payment_method: {
            card: cardElement,
          },
        }
      );

      if (stripeError) {
        throw new Error(
          stripeError.message ||
            "Stripe payment failed"
        );
      }

      if (
        !paymentIntent ||
        paymentIntent.status !== "succeeded"
      ) {
        throw new Error(
          "Payment was not completed successfully"
        );
      }

      // ==========================================
      // STEP 4: CONFIRM PAYMENT IN BACKEND
      // ==========================================

      await api.post(
        "/payments/confirm",
        {
          payment_intent_id:
            payment_intent_id,
        }
      );

      // ==========================================
      // STEP 5: SUCCESS
      // ==========================================

      alert(
        "Payment successful! Your subscription has been upgraded to Pro."
      );

      if (onPaymentSuccess) {
        await onPaymentSuccess();
      }

      if (onClose) {
        onClose();
      }
    } catch (err) {
      console.error(
        "Payment error:",
        err
      );

      setError(
        err.response?.data?.detail ||
          err.message ||
          "Payment failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-modal-overlay">
      <div className="payment-modal">

        <button
          type="button"
          className="payment-close-button"
          onClick={onClose}
          disabled={loading}
        >
          ×
        </button>

        <div className="payment-header">
          <h2>Upgrade to Pro</h2>

          <p>
            Complete your payment securely
            using Stripe.
          </p>
        </div>

        <div className="payment-plan-summary">

          <div>
            <span className="payment-label">
              Plan
            </span>

            <strong>
              Pro Plan
            </strong>
          </div>

          <div>
            <span className="payment-label">
              Amount
            </span>

            <strong className="payment-price">
              ₹999
            </strong>
          </div>

        </div>

        {error && (
          <div className="payment-error">
            {error}
          </div>
        )}

        <form onSubmit={handlePayment}>

          <label className="card-label">
            Card Details
          </label>

          <div className="stripe-card-container">

            <CardElement
              options={{
                hidePostalCode: true,

                style: {
                  base: {
                    fontSize: "16px",
                    color: "#172033",

                    fontFamily:
                      "Arial, sans-serif",

                    "::placeholder": {
                      color: "#94a3b8",
                    },
                  },

                  invalid: {
                    color: "#dc2626",
                  },
                },
              }}
            />

          </div>

          <div className="test-card-info">

            <strong>
              Stripe Test Card
            </strong>

            <p>
              Card: 4242 4242 4242 4242
            </p>

            <p>
              Expiry: Any future date
            </p>

            <p>
              CVC: Any 3 digits
            </p>

          </div>

          <div className="payment-actions">

            <button
              type="button"
              className="cancel-payment-button"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="pay-now-button"
              disabled={
                !stripe ||
                !elements ||
                loading
              }
            >
              {loading
                ? "Processing Payment..."
                : "Pay ₹999"}
            </button>

          </div>

        </form>

        <p className="secure-payment-text">
          🔒 Secure payment powered by Stripe
        </p>

      </div>
    </div>
  );
}

export default StripePaymentForm;