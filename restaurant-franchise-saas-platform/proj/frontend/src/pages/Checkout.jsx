import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import Navbar from "../components/Navbar";

// ──────────────────────────────────────────────
// Stripe.js is loaded via CDN in index.html.
// We access it through window.Stripe.
// ──────────────────────────────────────────────

function Checkout() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [cart, setCart] = useState([]);
  const [step, setStep] = useState("summary"); // summary | payment | processing | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const [completedOrder, setCompletedOrder] = useState(null);

  // Card form fields (used when Stripe is not configured — test mode)
  const [cardName, setCardName] = useState("");
  const [stripeReady, setStripeReady] = useState(false);
  const [stripe, setStripe] = useState(null);
  const [cardElement, setCardElement] = useState(null);

  const STRIPE_PK = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "";

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }
    const saved = JSON.parse(localStorage.getItem("cart") || "[]");
    if (saved.length === 0) {
      navigate("/customer-menu");
      return;
    }
    setCart(saved);
  }, []);

  // Mount Stripe Elements once we reach the payment step
  useEffect(() => {
    if (step !== "payment") return;
    if (!STRIPE_PK) {
      // No Stripe key — use simulated card UI
      setStripeReady(true);
      return;
    }

    const scriptId = "stripe-js";
    const existing = document.getElementById(scriptId);

    const init = () => {
      const stripeInstance = window.Stripe(STRIPE_PK);
      const elements = stripeInstance.elements();
      const card = elements.create("card", {
        style: {
          base: {
            fontSize: "16px",
            color: "#374151",
            "::placeholder": { color: "#9CA3AF" },
          },
        },
      });
      card.mount("#stripe-card-element");
      setStripe(stripeInstance);
      setCardElement(card);
      setStripeReady(true);
    };

    if (existing) {
      if (window.Stripe) init();
      else existing.addEventListener("load", init);
    } else {
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://js.stripe.com/v3/";
      script.onload = init;
      document.head.appendChild(script);
    }
  }, [step]);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // ── Step 1: Confirm order summary → go to payment ─────────────────────────
  const goToPayment = () => setStep("payment");

  // ── Step 2: Submit payment ─────────────────────────────────────────────────
  const handlePay = async () => {
    if (!cardName.trim()) {
      setErrorMsg("Please enter the name on card.");
      return;
    }
    setErrorMsg("");
    setStep("processing");

    try {
      const branchId = cart[0]?.branch_id || 1;
      const totalAmount = parseFloat(total.toFixed(2));

      // 2a. Create the order (payment_status = "pending")
      const orderRes = await API.post(
        "/order/create",
        {
          branch_id: branchId,
          total_amount: totalAmount,
          items: cart.map((c) => ({
            menu_item_id: c.id,
            quantity: c.quantity,
            price: c.price,
          })),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const orderId = orderRes.data.data.id;

      // 2b. Create Stripe PaymentIntent
      const intentRes = await API.post(
        "/payment/create-intent",
        { order_id: orderId, amount: totalAmount },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const clientSecret = intentRes.data.client_secret;

      let stripePaymentId = "";

      if (stripe && cardElement && STRIPE_PK) {
        // 2c-real. Confirm card payment with Stripe.js
        const result = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: cardElement,
            billing_details: { name: cardName },
          },
        });

        if (result.error) {
          setErrorMsg(result.error.message || "Payment failed.");
          setStep("error");
          return;
        }

        stripePaymentId = result.paymentIntent.id;
      } else {
        // 2c-simulated. No real Stripe key — use the intent id from backend
        // Extract the PaymentIntent id from the client_secret (format: pi_xxx_secret_yyy)
        stripePaymentId = clientSecret.split("_secret_")[0];
      }

      // 2d. Confirm payment on backend → sets payment_status = "paid"
      await API.post(
        `/payment/confirm/${orderId}?stripe_payment_id=${stripePaymentId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // 2e. Success!
      localStorage.removeItem("cart");
      setCompletedOrder({ id: orderId, total: totalAmount });
      setStep("success");
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.message ||
        "Something went wrong. Please try again.";
      setErrorMsg(msg);
      setStep("error");
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  if (step === "success") {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
          <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
            <div className="text-6xl mb-4">✅</div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Payment Successful!</h1>
            <p className="text-gray-500 mb-1">Order #{completedOrder?.id} has been placed.</p>
            <p className="text-green-600 font-bold text-xl mb-6">
              ₹{completedOrder?.total?.toFixed(2)} paid
            </p>
            <p className="text-sm text-gray-400 mb-6">
              A confirmation email has been sent to you.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => navigate("/my-orders")}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                View My Orders
              </button>
              <button
                onClick={() => navigate("/customer-menu")}
                className="bg-gray-100 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-200 transition"
              >
                Order More
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (step === "error") {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
          <div className="bg-white rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
            <div className="text-6xl mb-4">❌</div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Payment Failed</h1>
            <p className="text-red-500 mb-6">{errorMsg}</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setStep("payment")}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
              >
                Try Again
              </button>
              <button
                onClick={() => navigate("/customer-menu")}
                className="bg-gray-100 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-200 transition"
              >
                Back to Menu
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (step === "processing") {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Processing your payment…</p>
            <p className="text-gray-400 text-sm mt-1">Please do not close this window.</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">
            {step === "summary" ? "🧾 Order Summary" : "💳 Payment"}
          </h1>

          <div className="flex gap-8">
            {/* Left: Order summary (always visible) */}
            <div className="flex-1">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
                <h2 className="font-bold text-gray-700 mb-4 text-lg">Your Items</h2>
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div key={item.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                      <div>
                        <p className="font-medium text-gray-800">{item.name}</p>
                        <p className="text-sm text-gray-400">Qty: {item.quantity} × ₹{item.price}</p>
                      </div>
                      <p className="font-bold text-green-600">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-green-600">₹{total.toFixed(2)}</span>
                </div>
              </div>

              {step === "summary" && (
                <div className="flex gap-3">
                  <button
                    onClick={() => navigate("/customer-menu")}
                    className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-200 transition"
                  >
                    ← Edit Cart
                  </button>
                  <button
                    onClick={goToPayment}
                    className="flex-1 bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition"
                  >
                    Continue to Payment →
                  </button>
                </div>
              )}
            </div>

            {/* Right: Payment form */}
            {step === "payment" && (
              <div className="w-96">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <h2 className="font-bold text-gray-700 mb-5 text-lg flex items-center gap-2">
                    <span>🔒</span> Secure Payment
                  </h2>

                  {/* Name on card */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Name on Card
                    </label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                    />
                  </div>

                  {/* Stripe Card Element OR test card UI */}
                  {STRIPE_PK ? (
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Card Details
                      </label>
                      <div
                        id="stripe-card-element"
                        className="border border-gray-300 rounded-lg px-4 py-3 bg-white"
                      />
                    </div>
                  ) : (
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Card Number
                      </label>
                      <input
                        type="text"
                        placeholder="4242 4242 4242 4242"
                        maxLength={19}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                        readOnly
                        defaultValue="4242 4242 4242 4242"
                      />
                      <div className="flex gap-3 mt-3">
                        <div className="flex-1">
                          <label className="block text-sm font-medium text-gray-600 mb-1">
                            Expiry
                          </label>
                          <input
                            type="text"
                            placeholder="MM / YY"
                            defaultValue="12 / 29"
                            readOnly
                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="block text-sm font-medium text-gray-600 mb-1">
                            CVC
                          </label>
                          <input
                            type="text"
                            placeholder="123"
                            defaultValue="123"
                            readOnly
                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
                          />
                        </div>
                      </div>
                      <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2 mt-3">
                        ⚠️ Test mode — STRIPE_PUBLISHABLE_KEY not set. Payment will be simulated.
                      </p>
                    </div>
                  )}

                  {errorMsg && (
                    <p className="text-red-500 text-sm mb-3">{errorMsg}</p>
                  )}

                  <button
                    onClick={handlePay}
                    disabled={!stripeReady}
                    className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition disabled:opacity-50 mt-2"
                  >
                    Pay ₹{total.toFixed(2)}
                  </button>

                  <button
                    onClick={() => setStep("summary")}
                    className="w-full mt-2 text-gray-500 text-sm hover:underline"
                  >
                    ← Back to summary
                  </button>

                  <div className="mt-4 flex items-center justify-center gap-1 text-xs text-gray-400">
                    <span>🔒</span>
                    <span>Payments secured by Stripe</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default Checkout;
