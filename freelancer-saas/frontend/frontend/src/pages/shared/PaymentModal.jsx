import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

import api from "../../api/axios";

const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
);


function CheckoutForm({ milestone, onDone, onClose }) {

  const stripe = useStripe();
  const elements = useElements();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  const handlePay = async () => {

    setError("");

    if (!stripe || !elements) {
      setError("Stripe is not loaded yet");
      return;
    }

    const cardElement = elements.getElement(CardElement);

    if (!cardElement) {
      setError("Card details are missing");
      return;
    }

    setLoading(true);

    try {

      // =================================================
      // STEP 1
      // Create PaymentIntent in backend
      // =================================================

      const res = await api.post(
        "/payments/",
        {
          milestone_id: milestone.id,
        }
      );

      const clientSecret = res.data.client_secret;
      const paymentId = res.data.payment_id;

      if (!clientSecret) {
        throw new Error(
          "Stripe client secret was not returned"
        );
      }

      if (!paymentId) {
        throw new Error(
          "Payment ID was not returned"
        );
      }


      // =================================================
      // STEP 2
      // Confirm payment with Stripe
      // =================================================

      const result = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: cardElement,
          },
        }
      );


      // =================================================
      // STEP 3
      // Stripe payment error
      // =================================================

      if (result.error) {

        setError(
          result.error.message ||
          "Payment failed"
        );

        return;
      }


      // =================================================
      // STEP 4
      // Check Stripe result
      // =================================================

      if (
        result.paymentIntent &&
        result.paymentIntent.status === "succeeded"
      ) {

        // =================================================
        // STEP 5
        // Tell backend to verify Stripe payment
        // and update DB
        // =================================================

        const confirmResponse = await api.post(
          `/payments/${paymentId}/confirm`
        );

        console.log(
          "PAYMENT CONFIRMED:",
          confirmResponse.data
        );


        // =================================================
        // STEP 6
        // Notify parent page
        // =================================================

        onDone(paymentId);

        return;
      }


      // Payment not successful

      setError(
        `Payment not completed. Status: ${
          result.paymentIntent?.status || "unknown"
        }`
      );

    } catch (err) {

      console.error(
        "PAYMENT ERROR:",
        err
      );

      setError(
        err.response?.data?.detail ||
        err.message ||
        "Payment failed"
      );

    } finally {

      setLoading(false);

    }
  };


  return (

    <div className="space-y-4">

      <p className="text-sm text-slate-600">

        Fund milestone{" "}

        <span className="font-semibold">
          {milestone.title}
        </span>

        {" "}— ₹{milestone.amount}

      </p>


      {/* Card */}

      <div className="border border-slate-300 rounded-lg px-3 py-3">

        <CardElement
          options={{
            style: {
              base: {
                fontSize: "14px",
              },
            },
          }}
        />

      </div>


      {/* Test Card */}

      <p className="text-xs text-slate-400">

        Stripe test card:

        <br />

        <strong>
          4242 4242 4242 4242
        </strong>

        <br />

        Any future date and any CVC.

      </p>


      {/* Error */}

      {error && (

        <div className="text-sm bg-red-50 text-red-600 px-3 py-2 rounded-lg">

          {error}

        </div>

      )}


      {/* Buttons */}

      <div className="flex gap-2">

        <button
          type="button"
          className="btn-secondary flex-1"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </button>


        <button
          type="button"
          className="btn-primary flex-1"
          onClick={handlePay}
          disabled={
            !stripe ||
            !elements ||
            loading
          }
        >

          {loading
            ? "Processing..."
            : "Pay & Fund Milestone"}

        </button>

      </div>

    </div>
  );
}


export default function PaymentModal({
  milestone,
  onClose,
  onDone,
}) {

  return (

    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">

      <div className="bg-white rounded-xl p-6 w-full max-w-md">

        <h3 className="font-bold mb-4">
          Fund Milestone
        </h3>


        <Elements stripe={stripePromise}>

          <CheckoutForm
            milestone={milestone}
            onClose={onClose}
            onDone={onDone}
          />

        </Elements>

      </div>

    </div>
  );
}