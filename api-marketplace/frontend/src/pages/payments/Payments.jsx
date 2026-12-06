import { useEffect, useState } from "react";
import api from "../../services/api";
import DashboardLayout from "../../layouts/DashboardLayout";

function Payments() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [plans, setPlans] = useState([]);

  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [changingPlanId, setChangingPlanId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [selectedSubscription, setSelectedSubscription] =
    useState(null);

  const [showPlanForm, setShowPlanForm] = useState(false);
  const [selectedPlanSubscription, setSelectedPlanSubscription] =
    useState(null);
  const [selectedPlanId, setSelectedPlanId] = useState("");

  const [paymentToken, setPaymentToken] = useState(
    "tok_visa"
  );

  const token = localStorage.getItem("access_token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  /* ============================================================
     FETCH SUBSCRIPTIONS
  ============================================================ */

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/subscriptions/", {
        headers,
      });

      setSubscriptions(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      console.error("Billing error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load billing information"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ============================================================
     FETCH PLANS FOR API
  ============================================================ */

  const fetchPlans = async (apiId) => {
    try {
      const response = await api.get(
        `/apis/${apiId}/plans`,
        {
          headers,
        }
      );

      setPlans(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (error) {
      console.error("Plans error:", error);

      setError(
        error.response?.data?.detail ||
          "Failed to load API plans"
      );

      setPlans([]);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  /* ============================================================
     PAYMENT
  ============================================================ */

  const handlePayment = async (event) => {
    event.preventDefault();

    if (!selectedSubscription) {
      setError("Please select a subscription.");
      return;
    }

    if (!paymentToken.trim()) {
      setError("Please enter a payment token.");
      return;
    }

    try {
      setProcessingId(selectedSubscription.id);
      setError("");
      setSuccess("");

      const paymentMethodResponse =
        await api.post(
          "/payments/test/payment-method",
          {
            token: paymentToken.trim(),
          },
          {
            headers,
          }
        );

      const paymentMethodId =
        paymentMethodResponse.data
          ?.payment_method_id;

      if (!paymentMethodId) {
        throw new Error(
          "Payment method was not created."
        );
      }

      const paymentResponse = await api.post(
        `/payments/subscriptions/${selectedSubscription.id}`,
        {
          payment_method_id: paymentMethodId,
        },
        {
          headers,
        }
      );

      setSuccess(
        paymentResponse.data?.message ||
          "Payment processed successfully."
      );

      setShowPaymentForm(false);
      setSelectedSubscription(null);

      await fetchSubscriptions();
    } catch (error) {
      console.error("Payment error:", error);

      setError(
        error.response?.data?.detail ||
          error.message ||
          "Payment failed"
      );
    } finally {
      setProcessingId(null);
    }
  };

  /* ============================================================
     OPEN CHANGE PLAN
  ============================================================ */

  const openChangePlan = async (subscription) => {
    try {
      setError("");
      setSuccess("");
      setPlans([]);

      setSelectedPlanSubscription(
        subscription
      );

      setSelectedPlanId("");

      await fetchPlans(subscription.api_id);

      setShowPlanForm(true);
    } catch (error) {
      console.error(
        "Open change plan error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          "Failed to load plans"
      );
    }
  };

  /* ============================================================
     CHANGE PLAN
  ============================================================ */

  const handleChangePlan = async (event) => {
    event.preventDefault();

    if (!selectedPlanSubscription) {
      setError("Please select a subscription.");
      return;
    }

    if (!selectedPlanId) {
      setError("Please select a plan.");
      return;
    }

    if (
      Number(selectedPlanId) ===
      Number(selectedPlanSubscription.plan_id)
    ) {
      setError(
        "Please select a different plan."
      );
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to change this subscription plan?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setChangingPlanId(
        selectedPlanSubscription.id
      );

      setError("");
      setSuccess("");

      const response = await api.post(
        `/payments/subscriptions/${selectedPlanSubscription.id}/change-plan`,
        {
          plan_id: Number(selectedPlanId),
        },
        {
          headers,
        }
      );

      setSuccess(
        response.data?.message ||
          "Subscription plan changed successfully."
      );

      setShowPlanForm(false);
      setSelectedPlanSubscription(null);
      setSelectedPlanId("");
      setPlans([]);

      await fetchSubscriptions();
    } catch (error) {
      console.error(
        "Change plan error:",
        error
      );

      setError(
        error.response?.data?.detail ||
          error.message ||
          "Failed to change subscription plan"
      );
    } finally {
      setChangingPlanId(null);
    }
  };

  /* ============================================================
     CLOSE PLAN FORM
  ============================================================ */

  const closePlanForm = () => {
    setShowPlanForm(false);
    setSelectedPlanSubscription(null);
    setSelectedPlanId("");
    setPlans([]);
    setError("");
  };

  /* ============================================================
     CLOSE PAYMENT FORM
  ============================================================ */

  const closePaymentForm = () => {
    setShowPaymentForm(false);
    setSelectedSubscription(null);
    setError("");
  };

  /* ============================================================
     HELPERS
  ============================================================ */

  const formatDate = (value) => {
    if (!value) {
      return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString();
  };

  const formatAmount = (value) => {
    if (value === null || value === undefined) {
      return "-";
    }

    const number = Number(value);

    if (Number.isNaN(number)) {
      return value;
    }

    return `₹${number.toLocaleString("en-IN")}`;
  };

  const getPlanName = (plan) => {
    return (
      plan.name ||
      plan.plan_name ||
      `Plan #${plan.id}`
    );
  };

  const getPlanPrice = (plan) => {
    const price =
      plan.price ??
      plan.amount ??
      plan.monthly_price;

    return formatAmount(price);
  };

  const getPlanQuota = (plan) => {
    return (
      plan.monthly_request_limit ??
      plan.requests_per_month ??
      plan.quota ??
      "-"
    );
  };

  const getPlanRateLimit = (plan) => {
    return (
      plan.requests_per_minute ??
      plan.rate_limit ??
      "-"
    );
  };

  const activeSubscriptions =
    subscriptions.filter(
      (item) =>
        String(
          item.status || ""
        ).toUpperCase() === "ACTIVE"
    );

  const pendingSubscriptions =
    subscriptions.filter(
      (item) =>
        String(
          item.status || ""
        ).toUpperCase() === "PENDING"
    );

  /* ============================================================
     LOADING
  ============================================================ */

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[500px] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"></div>

            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading billing information...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* ========================================================
          HEADER
      ======================================================== */}

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            Developer Portal
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Billing & Payments
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your API subscription payments and plans.
          </p>
        </div>

        <button
          onClick={fetchSubscriptions}
          className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {/* ========================================================
          MESSAGES
      ======================================================== */}

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-700">
            {error}
          </p>
        </div>
      )}

      {success && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-700">
            {success}
          </p>
        </div>
      )}

      {/* ========================================================
          SUMMARY
      ======================================================== */}

      <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Subscriptions
          </p>

          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {subscriptions.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Your API subscriptions
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active Subscriptions
          </p>

          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {activeSubscriptions.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Currently active
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Pending Payments
          </p>

          <h2 className="mt-3 text-3xl font-bold text-yellow-600">
            {pendingSubscriptions.length}
          </h2>

          <p className="mt-2 text-xs text-slate-400">
            Awaiting payment
          </p>
        </div>
      </div>

      {/* ========================================================
          CHANGE PLAN FORM
      ======================================================== */}

      {showPlanForm &&
        selectedPlanSubscription && (
          <div className="mb-8 rounded-2xl border border-blue-200 bg-blue-50 p-7 shadow-sm">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Change Subscription Plan
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Subscription #
                  {selectedPlanSubscription.id}
                  {" • "}
                  Current Plan #
                  {selectedPlanSubscription.plan_id}
                </p>
              </div>

              <button
                type="button"
                onClick={closePlanForm}
                className="text-sm font-medium text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>

            <form
              onSubmit={handleChangePlan}
              className="max-w-2xl"
            >
              {plans.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-6 text-center">
                  <p className="text-sm text-slate-500">
                    No plans available for this API.
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {plans.map((plan) => {
                      const isCurrent =
                        Number(plan.id) ===
                        Number(
                          selectedPlanSubscription.plan_id
                        );

                      const isSelected =
                        Number(selectedPlanId) ===
                        Number(plan.id);

                      return (
                        <button
                          type="button"
                          key={plan.id}
                          onClick={() =>
                            !isCurrent &&
                            setSelectedPlanId(
                              String(plan.id)
                            )
                          }
                          disabled={isCurrent}
                          className={`rounded-xl border p-5 text-left transition ${
                            isCurrent
                              ? "cursor-not-allowed border-slate-200 bg-slate-100"
                              : isSelected
                              ? "border-blue-500 bg-white ring-2 ring-blue-200"
                              : "border-slate-200 bg-white hover:border-blue-300"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-bold text-slate-900">
                                {getPlanName(
                                  plan
                                )}
                              </h3>

                              <p className="mt-1 text-sm text-slate-500">
                                Plan #{plan.id}
                              </p>
                            </div>

                            {isCurrent && (
                              <span className="rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600">
                                Current
                              </span>
                            )}

                            {isSelected && (
                              <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
                                Selected
                              </span>
                            )}
                          </div>

                          <p className="mt-4 text-2xl font-bold text-slate-900">
                            {getPlanPrice(plan)}
                          </p>

                          <div className="mt-4 space-y-2 text-sm text-slate-600">
                            <p>
                              Monthly Requests:{" "}
                              <span className="font-semibold">
                                {getPlanQuota(
                                  plan
                                )}
                              </span>
                            </p>

                            <p>
                              Requests/Minute:{" "}
                              <span className="font-semibold">
                                {getPlanRateLimit(
                                  plan
                                )}
                              </span>
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="submit"
                    disabled={
                      !selectedPlanId ||
                      changingPlanId ===
                        selectedPlanSubscription.id
                    }
                    className="mt-6 w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {changingPlanId ===
                    selectedPlanSubscription.id
                      ? "Changing Plan..."
                      : "Change Plan"}
                  </button>
                </>
              )}
            </form>
          </div>
        )}

      {/* ========================================================
          PAYMENT FORM
      ======================================================== */}

      {showPaymentForm &&
        selectedSubscription && (
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Make Payment
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Complete payment for Subscription #
                  {selectedSubscription.id}.
                </p>
              </div>

              <button
                onClick={closePaymentForm}
                className="text-sm font-medium text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>

            <form
              onSubmit={handlePayment}
              className="max-w-xl"
            >
              <div className="mb-5">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Payment Token
                </label>

                <input
                  type="text"
                  value={paymentToken}
                  onChange={(event) =>
                    setPaymentToken(
                      event.target.value
                    )
                  }
                  placeholder="Enter Stripe test token"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-2 text-xs text-slate-400">
                  Use the Stripe test payment token
                  configured for your backend testing.
                </p>
              </div>

              <div className="mb-6 rounded-xl bg-slate-50 p-4">
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">
                    Subscription
                  </span>

                  <span className="text-sm font-semibold text-slate-800">
                    #{selectedSubscription.id}
                  </span>
                </div>

                <div className="mt-3 flex justify-between">
                  <span className="text-sm text-slate-500">
                    API
                  </span>

                  <span className="text-sm font-semibold text-slate-800">
                    #{selectedSubscription.api_id}
                  </span>
                </div>

                <div className="mt-3 flex justify-between">
                  <span className="text-sm text-slate-500">
                    Plan
                  </span>

                  <span className="text-sm font-semibold text-slate-800">
                    #{selectedSubscription.plan_id}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={
                  processingId ===
                  selectedSubscription.id
                }
                className="w-full rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {processingId ===
                selectedSubscription.id
                  ? "Processing Payment..."
                  : "Pay Now"}
              </button>
            </form>
          </div>
        )}

      {/* ========================================================
          SUBSCRIPTIONS
      ======================================================== */}

      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-7 py-5">
          <h2 className="text-xl font-bold text-slate-900">
            Subscription Billing
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            View subscription payment status and manage plans.
          </p>
        </div>

        {subscriptions.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-500">
              ₹
            </div>

            <h3 className="mt-5 text-lg font-semibold text-slate-800">
              No Subscriptions
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              You don't have any subscriptions to manage.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    ID
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    API
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Plan
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Started
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Expires
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {subscriptions.map(
                  (subscription) => {
                    const status = String(
                      subscription.status || ""
                    ).toUpperCase();

                    const isPending =
                      status === "PENDING";

                    const isActive =
                      status === "ACTIVE";

                    return (
                      <tr
                        key={subscription.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-5 text-sm font-semibold text-slate-800">
                          #{subscription.id}
                        </td>

                        <td className="px-6 py-5 text-sm font-medium text-slate-700">
                          API #
                          {subscription.api_id}
                        </td>

                        <td className="px-6 py-5 text-sm font-medium text-slate-700">
                          Plan #
                          {subscription.plan_id}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              status ===
                              "ACTIVE"
                                ? "bg-green-100 text-green-700"
                                : status ===
                                  "PENDING"
                                ? "bg-yellow-100 text-yellow-700"
                                : status ===
                                  "CANCELLED"
                                ? "bg-red-100 text-red-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {subscription.status ||
                              "-"}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-sm text-slate-600">
                          {formatDate(
                            subscription.started_at
                          )}
                        </td>

                        <td className="px-6 py-5 text-sm text-slate-600">
                          {formatDate(
                            subscription.expires_at
                          )}
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex flex-wrap justify-end gap-2">
                            {isPending && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedSubscription(
                                    subscription
                                  );

                                  setShowPaymentForm(
                                    true
                                  );

                                  setError("");
                                  setSuccess("");
                                }}
                                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                              >
                                Make Payment
                              </button>
                            )}

                            {isActive && (
                              <button
                                type="button"
                                onClick={() =>
                                  openChangePlan(
                                    subscription
                                  )
                                }
                                disabled={
                                  changingPlanId ===
                                  subscription.id
                                }
                                className="rounded-lg border border-purple-200 bg-purple-50 px-4 py-2.5 text-sm font-semibold text-purple-700 transition hover:bg-purple-100 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {changingPlanId ===
                                subscription.id
                                  ? "Changing..."
                                  : "Change Plan"}
                              </button>
                            )}

                            {isActive && (
                              <span className="flex items-center rounded-lg bg-green-50 px-4 py-2.5 text-sm font-medium text-green-600">
                                Paid
                              </span>
                            )}

                            {!isPending &&
                              !isActive && (
                                <span className="flex items-center px-4 py-2.5 text-sm text-slate-400">
                                  -
                                </span>
                              )}
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================
          PAYMENT INFORMATION
      ======================================================== */}

      <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-50 p-6">
        <h2 className="text-lg font-bold text-blue-900">
          Payment Information
        </h2>

        <p className="mt-2 text-sm leading-6 text-blue-800">
          Payments are processed through the configured
          Stripe integration. Subscription payment status
          is updated by the backend after Stripe processing.
          Active subscriptions can also be upgraded or
          downgraded through Change Plan.
        </p>
      </div>
    </DashboardLayout>
  );
}

export default Payments;