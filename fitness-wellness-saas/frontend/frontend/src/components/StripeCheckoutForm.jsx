import { useState } from "react";
import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";

const CARD_OPTIONS = {
  style: {
    base: {
      fontSize: "14px",
      fontFamily: "Inter, sans-serif",
      color: "#161D1B",
      "::placeholder": { color: "#9A9484" },
    },
    invalid: { color: "#E85C33" },
  },
};

export default function StripeCheckoutForm({ clientSecret, amount, onSuccess, onCancel }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  async function handlePay(e) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    setError("");

    const { error: confirmError, paymentIntent } = await stripe.confirmCardPayment(
      clientSecret,
      {
        payment_method: {
          card: elements.getElement(CardElement),
        },
      }
    );

    if (confirmError) {
      setError(confirmError.message || "Payment failed. Check your card details.");
      setProcessing(false);
      return;
    }

    setProcessing(false);
    onSuccess(paymentIntent);
  }

  return (
    <form onSubmit={handlePay} className="space-y-4">
      <div>
        <div className="text-[0.65rem] font-mono uppercase tracking-widest text-ink2 mb-2">
          Amount Due
        </div>
        <div className="scoreboard-num text-4xl text-ink">
          ₹{Number(amount).toLocaleString("en-IN")}
        </div>
      </div>

      <div>
        <label className="label">Card Details</label>
        <div className="input py-3">
          <CardElement options={CARD_OPTIONS} />
        </div>
        <p className="text-xs text-ink2 mt-1">
          Test mode — use 4242 4242 4242 4242, any future date, any CVC.
        </p>
      </div>

      {error && <p className="text-sm text-coral">{error}</p>}

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={processing}>
          Cancel
        </button>
        <button type="submit" disabled={!stripe || processing} className="btn btn-primary">
          {processing ? "Processing…" : "Pay Now"}
        </button>
      </div>
    </form>
  );
}
