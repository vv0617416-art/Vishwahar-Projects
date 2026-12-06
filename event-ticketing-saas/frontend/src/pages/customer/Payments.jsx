import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  Elements,
  CardElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";

import { loadStripe } from "@stripe/stripe-js";

import api from "../../services/api";


// Stripe publishable key
const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
);


// =====================================================
// CARD PAYMENT FORM
// =====================================================

function CardPaymentForm({ paymentIntentId }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handlePayment = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      setMessage("Stripe is not ready");
      return;
    }

    const cardElement = elements.getElement(CardElement);

    if (!cardElement) {
      setMessage("Card element not found");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      // ==========================================
      // Confirm payment directly with Stripe
      // ==========================================

      const result = await stripe.confirmCardPayment(
        paymentIntentId.client_secret,
        {
          payment_method: {
            card: cardElement,
          },
        }
      );

      if (result.error) {
        console.log(result.error);

        setMessage(result.error.message);
        setLoading(false);

        return;
      }

      // ==========================================
      // Stripe payment successful
      // ==========================================

      console.log(
        "Stripe Payment Success:",
        result.paymentIntent
      );

      // ==========================================
      // Tell backend to update DB
      // ==========================================

      const response = await api.post(
        "/payments/confirm",
        {
          payment_intent_id:
            paymentIntentId.payment_intent_id,
        }
      );

      console.log(
        "Backend payment confirmation:",
        response.data
      );

      alert("Payment Completed Successfully");

      // Go to tickets
      navigate("/tickets");

    } catch (error) {
      console.log(error);

      setMessage(
        error.response?.data?.detail ||
        error.message ||
        "Payment failed"
      );
    } finally {
      setLoading(false);
    }
  };


  return (
    <form onSubmit={handlePayment}>

      <div
        style={{
          border: "1px solid #ccc",
          padding: "15px",
          borderRadius: "5px",
          marginBottom: "20px",
          background: "#fff",
        }}
      >
        <CardElement
          options={{
            style: {
              base: {
                fontSize: "16px",
                color: "#32325d",
                "::placeholder": {
                  color: "#aab7c4",
                },
              },
              invalid: {
                color: "#fa755a",
              },
            },
          }}
        />
      </div>

      <button
        type="submit"
        disabled={!stripe || !elements || loading}
        style={{
          padding: "10px 25px",
          cursor: "pointer",
        }}
      >
        {loading ? "Processing..." : "Pay Now"}
      </button>

      {message && (
        <p
          style={{
            color: "red",
            marginTop: "15px",
          }}
        >
          {message}
        </p>
      )}

    </form>
  );
}


// =====================================================
// PAYMENTS PAGE
// =====================================================

function Payments() {
  const location = useLocation();

  const bookingId = location.state?.bookingId;

  const [paymentData, setPaymentData] = useState(null);
  const [loading, setLoading] = useState(false);


  // ===================================================
  // Create PaymentIntent
  // ===================================================

  useEffect(() => {
    if (bookingId) {
      createPayment();
    }
  }, [bookingId]);


  const createPayment = async () => {
    try {
      setLoading(true);

      const response = await api.post(
        "/payments/create",
        {
          booking_id: bookingId,
        }
      );

      console.log(
        "Payment created:",
        response.data
      );

      setPaymentData(response.data);

    } catch (error) {
      console.log(error);

      alert(
        error.response?.data?.detail ||
        error.message ||
        "Payment creation failed"
      );

    } finally {
      setLoading(false);
    }
  };


  // ===================================================
  // No booking
  // ===================================================

  if (!bookingId) {
    return (
      <div>
        <h2>Payment</h2>

        <p>
          No booking selected.
        </p>
      </div>
    );
  }


  // ===================================================
  // Loading
  // ===================================================

  if (loading) {
    return (
      <div>
        <h2>Payment</h2>

        <p>
          Creating Stripe Payment...
        </p>
      </div>
    );
  }


  // ===================================================
  // Payment failed
  // ===================================================

  if (!paymentData) {
    return (
      <div>
        <h2>Payment</h2>

        <p>
          Unable to create payment.
        </p>
      </div>
    );
  }


  // ===================================================
  // Stripe Elements
  // ===================================================

  return (
    <div
      style={{
        maxWidth: "550px",
        margin: "0 auto",
      }}
    >

      <h2>
        Complete Payment
      </h2>

      <p>
        Booking ID:{" "}
        <strong>
          {bookingId}
        </strong>
      </p>

      <hr />

      <br />

      <Elements
        stripe={stripePromise}
      >

        <CardPaymentForm
          paymentIntentId={paymentData}
        />

      </Elements>

    </div>
  );
}


export default Payments;