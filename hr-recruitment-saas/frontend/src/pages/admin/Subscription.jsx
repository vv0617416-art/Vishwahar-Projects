import { useEffect, useState } from "react";

import {
  Elements,
} from "@stripe/react-stripe-js";

import {
  loadStripe,
} from "@stripe/stripe-js";

import api from "../../api/axios";

import StripePaymentForm from "../../components/StripePaymentForm";


// ==========================================
// STRIPE PUBLISHABLE KEY
// ==========================================

const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
);


function Subscription() {
  const [subscription, setSubscription] = useState(null);
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Stripe payment states
  const [showPaymentForm, setShowPaymentForm] =
    useState(false);

  const [clientSecret, setClientSecret] =
    useState("");

  const [paymentIntentId, setPaymentIntentId] =
    useState("");


  // ==========================================
  // GET CURRENT USER
  // ==========================================

  const fetchCurrentUser = async () => {
    try {
      const response = await api.get("/auth/me");

      setUser(response.data);

      return response.data;
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load current user"
      );

      return null;
    }
  };


  // ==========================================
  // GET CURRENT SUBSCRIPTION
  // ==========================================

  const fetchSubscription = async () => {
    try {
      const response = await api.get(
        "/subscriptions/my-subscription"
      );

      setSubscription(response.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setSubscription(null);
      } else {
        setError(
          err.response?.data?.detail ||
            "Failed to load subscription"
        );
      }
    }
  };


  // ==========================================
  // LOAD PAGE DATA
  // ==========================================

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");

      await fetchCurrentUser();
      await fetchSubscription();

      setLoading(false);
    };

    loadData();
  }, []);


  // ==========================================
  // CHOOSE FREE PLAN
  // ==========================================

  const handleFreePlan = async () => {
    if (!user?.organization_id) {
      setError(
        "Your account is not assigned to an organization."
      );
      return;
    }

    setProcessing(true);
    setError("");
    setMessage("");

    try {
      const response = await api.post(
        "/subscriptions/",
        {
          organization_id: user.organization_id,
          plan: "free",
        }
      );

      setSubscription(response.data);

      setMessage(
        "Free plan activated successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to activate Free plan"
      );
    } finally {
      setProcessing(false);
    }
  };


  // ==========================================
  // START PRO PLAN PAYMENT
  // ==========================================

  const handleProPlan = async () => {
    setProcessing(true);
    setError("");
    setMessage("");

    try {
      const response = await api.post(
        "/payments/create-intent",
        {
          plan: "pro",
        }
      );

      setClientSecret(
        response.data.client_secret
      );

      setPaymentIntentId(
        response.data.payment_intent_id
      );

      setShowPaymentForm(true);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to start Stripe payment"
      );
    } finally {
      setProcessing(false);
    }
  };


  // ==========================================
  // PAYMENT SUCCESS
  // ==========================================

  const handlePaymentSuccess = async () => {
    setShowPaymentForm(false);

    setClientSecret("");
    setPaymentIntentId("");

    setMessage(
      "Payment successful. Your organization is now on the Pro plan."
    );

    await fetchSubscription();
  };


  // ==========================================
  // CANCEL PAYMENT
  // ==========================================

  const handleCancelPayment = () => {
    setShowPaymentForm(false);

    setClientSecret("");
    setPaymentIntentId("");
  };


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="page-container">
        <h2>Loading subscription...</h2>
      </div>
    );
  }


  return (
    <div className="page-container">

      {/* PAGE HEADER */}

      <div className="page-header">
        <h1>Subscription</h1>

        <p>
          Choose the best subscription plan for your
          organization.
        </p>
      </div>


      {/* SUCCESS MESSAGE */}

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}


      {/* ERROR MESSAGE */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}


      {/* CURRENT SUBSCRIPTION */}

      {subscription && (
        <>
          <h2 className="section-title">
            Current Subscription
          </h2>

          <div className="stats-grid">

            <div className="stat-card">
              <span>Current Plan</span>

              <h2>
                {subscription.plan?.toUpperCase()}
              </h2>
            </div>


            <div className="stat-card">
              <span>Subscription Status</span>

              <h2>
                {subscription.status}
              </h2>
            </div>


            <div className="stat-card">
              <span>Expiry Date</span>

              <h2>
                {subscription.expiry_date || "-"}
              </h2>
            </div>


            <div className="stat-card">
              <span>Organization ID</span>

              <h2>
                #{subscription.organization_id}
              </h2>
            </div>

          </div>
        </>
      )}


      {/* CHOOSE YOUR PLAN */}

      <h2 className="section-title">
        Choose Your Plan
      </h2>


      <div className="subscription-plans">

        {/* FREE PLAN */}

        <div className="plan-card">

          <div>
            <h2>Free Plan</h2>

            <div className="plan-price">
              ₹0
            </div>

            <p className="plan-description">
              Basic recruitment tools for small teams.
            </p>

            <ul className="plan-features">
              <li>Maximum 2 Recruiters</li>
              <li>Create and Manage Jobs</li>
              <li>Manage Job Applications</li>
              <li>Schedule Interviews</li>
              <li>Create Offer Letters</li>
            </ul>
          </div>


          <button
            className="plan-button free-plan-button"
            onClick={handleFreePlan}
            disabled={
              processing ||
              subscription?.plan?.toLowerCase() === "free"
            }
          >
            {subscription?.plan?.toLowerCase() === "free"
              ? "Current Plan"
              : processing
              ? "Processing..."
              : "Choose Free Plan"}
          </button>

        </div>


        {/* PRO PLAN */}

        <div className="plan-card pro-plan-card">

          <div className="recommended-badge">
            RECOMMENDED
          </div>

          <div>
            <h2>Pro Plan</h2>

            <div className="plan-price">
              ₹999
            </div>

            <p className="plan-description">
              Advanced recruitment tools for growing
              organizations.
            </p>

            <ul className="plan-features">
              <li>Unlimited Recruiters</li>
              <li>Everything in Free Plan</li>
              <li>Recruitment Analytics Dashboard</li>
              <li>Advanced Hiring Insights</li>
              <li>Priority Features</li>
            </ul>
          </div>


          <button
            className="plan-button pro-plan-button"
            onClick={handleProPlan}
            disabled={
              processing ||
              subscription?.plan?.toLowerCase() === "pro"
            }
          >
            {subscription?.plan?.toLowerCase() === "pro"
              ? "Current Plan"
              : processing
              ? "Processing..."
              : "Pay ₹999 & Upgrade"}
          </button>

        </div>

      </div>


      {/* STRIPE PAYMENT MODAL */}

      {showPaymentForm &&
        clientSecret &&
        paymentIntentId && (
          <Elements stripe={stripePromise}>
            <StripePaymentForm
              clientSecret={clientSecret}
              paymentIntentId={paymentIntentId}
              onPaymentSuccess={
                handlePaymentSuccess
              }
              onCancel={
                handleCancelPayment
              }
            />
          </Elements>
        )}

    </div>
  );
}

export default Subscription;