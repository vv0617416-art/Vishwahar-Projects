import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";

import {
  Elements,
  PaymentElement,
  useStripe,
  useElements
} from "@stripe/react-stripe-js";

import { loadStripe } from "@stripe/stripe-js";

const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
);


// ================= PAYMENT FORM =================

function PaymentForm({ paymentIntentId, onSuccess }) {

  const stripe = useStripe();
  const elements = useElements();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  const pay = async (e) => {

    e.preventDefault();

    if (!stripe || !elements) return;

    setLoading(true);
    setError("");

    const result = await stripe.confirmPayment({
      elements,
      redirect: "if_required"
    });

    if (result.error) {

      setError(result.error.message);
      setLoading(false);
      return;

    }


    if (
      result.paymentIntent &&
      result.paymentIntent.status === "succeeded"
    ) {

      const token = localStorage.getItem("token");

      const response = await fetch(
        `http://127.0.0.1:8000/payments/confirm/${paymentIntentId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {

        setError(data.detail || "Payment confirmation failed");

      } else {

        onSuccess();

      }

    }

    setLoading(false);

  };


  return (

    <form onSubmit={pay}>

      <h3>Payment Details</h3>

      <PaymentElement />

      {error && (
        <p style={{ color: "red" }}>
          {error}
        </p>
      )}

      <button
        className="primary-btn"
        disabled={loading}
      >

        {loading ? "Processing..." : "Pay Now"}

      </button>

    </form>

  );

}


// ================= MAIN =================

function PurchasePolicy() {

  const [policies, setPolicies] = useState([]);

  const [selected, setSelected] = useState(null);

  const [clientSecret, setClientSecret] = useState("");

  const [paymentId, setPaymentId] = useState("");

  const [error, setError] = useState("");

  const token = localStorage.getItem("token");


  // GET POLICIES

  const getPolicies = async () => {

    const response = await fetch(
      "http://127.0.0.1:8000/policies/",
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    setPolicies(data);

  };


  useEffect(() => {

    getPolicies();

  }, []);


  // CREATE PAYMENT

  const startPayment = async () => {

    setError("");

    const response = await fetch(
      "http://127.0.0.1:8000/payments/create-intent",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify({
          policy_plan_id: selected.id
        })
      }
    );


    const data = await response.json();


    if (!response.ok) {

      setError(data.detail || "Payment failed");
      return;

    }


    setClientSecret(data.client_secret);

    setPaymentId(data.payment_intent_id);

  };


  // PAYMENT SUCCESS

  const paymentSuccess = () => {

    alert("Payment successful! Policy activated.");

    setSelected(null);
    setClientSecret("");
    setPaymentId("");

  };


  return (

    <div className="app-layout">

      <Sidebar />

      <div className="main-area">

        <Navbar />

        <main className="dashboard">

          <h1>Purchase Policy</h1>

          <p>
            Choose an insurance policy plan
          </p>


          {error && (
            <p style={{ color: "red" }}>
              {error}
            </p>
          )}


          {/* POLICY TABLE */}

          <div className="table-container">

            <h2>Available Policy Plans</h2>

            <table>

              <thead>

                <tr>

                  <th>ID</th>
                  <th>Policy</th>
                  <th>Category</th>
                  <th>Premium</th>
                  <th>Coverage</th>
                  <th>Duration</th>
                  <th>Action</th>

                </tr>

              </thead>


              <tbody>

                {policies.map((policy) => (

                  <tr key={policy.id}>

                    <td>
                      #{policy.id}
                    </td>

                    <td>
                      {policy.policy_name}
                    </td>

                    <td>
                      {policy.category}
                    </td>

                    <td>
                      ₹{policy.premium_amount}
                    </td>

                    <td>
                      ₹{policy.coverage_amount}
                    </td>

                    <td>
                      {policy.duration} months
                    </td>

                    <td>

                      <button
                        className="primary-btn"
                        onClick={() => setSelected(policy)}
                      >
                        Select
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>


          {/* CONFIRM */}

          {selected && !clientSecret && (

            <div className="table-container">

              <h2>
                Confirm Purchase
              </h2>

              <p>
                Policy:
                <strong>
                  {" "}{selected.policy_name}
                </strong>
              </p>

              <p>
                Category:
                <strong>
                  {" "}{selected.category}
                </strong>
              </p>

              <p>
                Premium:
                <strong>
                  {" "}₹{selected.premium_amount}
                </strong>
              </p>

              <p>
                Coverage:
                <strong>
                  {" "}₹{selected.coverage_amount}
                </strong>
              </p>

              <p>
                Duration:
                <strong>
                  {" "}{selected.duration} months
                </strong>
              </p>


              <button
                className="primary-btn"
                onClick={startPayment}
              >
                Continue to Payment
              </button>


              <button
                className="secondary-btn"
                onClick={() => setSelected(null)}
              >
                Cancel
              </button>

            </div>

          )}


          {/* STRIPE */}

          {clientSecret && (

            <div className="table-container">

              <h2>
                Complete Payment
              </h2>

              <p>
                Amount:
                <strong>
                  {" "}₹{selected.premium_amount}
                </strong>
              </p>


              <Elements
                stripe={stripePromise}
                options={{
                  clientSecret: clientSecret
                }}
              >

                <PaymentForm
                  paymentIntentId={paymentId}
                  onSuccess={paymentSuccess}
                />

              </Elements>

            </div>

          )}

        </main>

      </div>

    </div>

  );

}

export default PurchasePolicy;