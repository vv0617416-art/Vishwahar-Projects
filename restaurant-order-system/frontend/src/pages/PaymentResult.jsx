import { Link, useSearchParams } from "react-router-dom";

export function PaymentSuccess() {
  const [sp] = useSearchParams();
  return (
    <div className="card mx-auto max-w-md space-y-3 text-center">
      <div className="text-5xl">✅</div>
      <h1 className="text-xl font-bold">Payment submitted</h1>
      <p className="text-sm text-stone-600">
        Stripe is confirming your payment. Your order will move to <b>CONFIRMED</b> once our server receives the Stripe webhook.
      </p>
      {sp.get("session_id") && <p className="break-all text-xs text-stone-400">Session: {sp.get("session_id")}</p>}
      <Link className="btn" to="/orders">View my orders</Link>
    </div>
  );
}

export function PaymentCancelled() {
  return (
    <div className="card mx-auto max-w-md space-y-3 text-center">
      <div className="text-5xl">❌</div>
      <h1 className="text-xl font-bold">Payment cancelled</h1>
      <p className="text-sm text-stone-600">No money was charged. You can retry from your orders page.</p>
      <Link className="btn" to="/orders">Go to orders</Link>
    </div>
  );
}
