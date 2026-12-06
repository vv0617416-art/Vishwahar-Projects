import { useEffect, useState } from "react";

import api from "../../services/api";

import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";

import { loadStripe } from "@stripe/stripe-js";


// =====================================================
// STRIPE
// =====================================================

const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
);


// =====================================================
// STRIPE PAYMENT FORM
// =====================================================

function StripePaymentForm({
  clientSecret,
  bookingId,
  paymentIntentId,
  onPaymentSuccess,
  onCancel,
}) {
  const stripe = useStripe();
  const elements = useElements();

  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [checkingPayment, setCheckingPayment] =
    useState(false);


  // ===================================================
  // CHECK PAYMENT STATUS
  // ===================================================

  const checkPaymentStatus = async () => {
    try {
      setCheckingPayment(true);

      for (let i = 0; i < 10; i++) {
        const response = await api.get(
          `/payments/booking/${bookingId}`
        );

        const paymentList = response.data || [];

        const payment = paymentList.find(
          (item) =>
            item.stripe_payment_id === paymentIntentId
        );

        if (
          payment &&
          (
            payment.status === "Paid" ||
            payment.status === "Successful"
          )
        ) {
          onPaymentSuccess();
          return;
        }

        await new Promise((resolve) =>
          setTimeout(resolve, 1500)
        );
      }

      setError(
        "Payment completed, but confirmation is still processing. Please refresh after a few seconds."
      );
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Unable to check payment status"
      );
    } finally {
      setCheckingPayment(false);
    }
  };


  // ===================================================
  // PAY NOW
  // ===================================================

  const handlePayment = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      setError("Stripe is still loading.");
      return;
    }

    try {
      setPaying(true);
      setError("");

      const result = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
      });

      // -----------------------------------------------
      // STRIPE ERROR
      // -----------------------------------------------

      if (result.error) {
        setError(
          result.error.message ||
            "Payment failed"
        );

        return;
      }

      // -----------------------------------------------
      // PAYMENT SUCCESS
      // -----------------------------------------------

      if (
        result.paymentIntent &&
        result.paymentIntent.status === "succeeded"
      ) {
        await checkPaymentStatus();
      } else {
        setError(
          "Payment was not completed."
        );
      }
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          err.message ||
          "Payment failed"
      );
    } finally {
      setPaying(false);
    }
  };


  return (
    <form
      onSubmit={handlePayment}
      className="space-y-5"
    >
      {/* Stripe Card Form */}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Card Details
        </label>

        <div className="border border-gray-300 rounded-lg p-4 bg-white">
          <PaymentElement />
        </div>
      </div>


      {/* Error */}

      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}


      {/* Checking */}

      {checkingPayment && (
        <div className="bg-yellow-100 text-yellow-700 px-4 py-3 rounded-lg">
          Payment successful. Waiting for payment confirmation...
        </div>
      )}


      {/* Buttons */}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={
            !stripe ||
            !elements ||
            paying ||
            checkingPayment
          }
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {paying
            ? "Processing..."
            : checkingPayment
            ? "Confirming..."
            : "Pay Now"}
        </button>


        <button
          type="button"
          onClick={onCancel}
          disabled={paying || checkingPayment}
          className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}


// =====================================================
// CUSTOMER PAYMENTS
// =====================================================

function CustomerPayments() {
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);

  const [selectedBooking, setSelectedBooking] =
    useState("");

  const [amount, setAmount] = useState("");

  const [paymentType, setPaymentType] =
    useState("Advance");


  const [loading, setLoading] =
    useState(true);

  const [paying, setPaying] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");


  // Stripe states

  const [clientSecret, setClientSecret] =
    useState("");

  const [paymentIntentId, setPaymentIntentId] =
    useState("");

  const [paymentBookingId, setPaymentBookingId] =
    useState("");


  // ===================================================
  // FETCH DATA
  // ===================================================

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const bookingsResponse =
        await api.get("/bookings/");

      setBookings(
        bookingsResponse.data || []
      );

      const paymentList = [];

      for (
        const booking of bookingsResponse.data
      ) {
        try {
          const response = await api.get(
            `/payments/booking/${booking.id}`
          );

          if (Array.isArray(response.data)) {
            paymentList.push(
              ...response.data
            );
          }
        } catch (err) {
          console.error(
            `Failed to load payments for booking ${booking.id}`,
            err
          );
        }
      }

      setPayments(paymentList);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load payment details"
      );
    } finally {
      setLoading(false);
    }
  };


  // ===================================================
  // INITIAL LOAD
  // ===================================================

  useEffect(() => {
    fetchData();
  }, []);


  // ===================================================
  // BOOKING CHANGE
  // ===================================================

  const handleBookingChange = (e) => {
    const bookingId = e.target.value;

    setSelectedBooking(bookingId);
    setError("");
    setSuccess("");

    if (!bookingId) {
      setAmount("");
      return;
    }

    const booking = bookings.find(
      (item) =>
        String(item.id) ===
        String(bookingId)
    );

    if (booking) {
      setAmount(
        Number(
          booking.remaining_amount || 0
        ).toString()
      );
    }
  };


  // ===================================================
  // CREATE PAYMENT
  // ===================================================

  const handleCreatePayment = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !selectedBooking ||
      !amount ||
      !paymentType
    ) {
      setError(
        "Booking, amount and payment type are required"
      );
      return;
    }


    const booking = bookings.find(
      (item) =>
        String(item.id) ===
        String(selectedBooking)
    );


    if (!booking) {
      setError("Booking not found");
      return;
    }


    // Don't allow more than remaining amount

    const remainingAmount = Number(
      booking.remaining_amount || 0
    );

    if (Number(amount) <= 0) {
      setError(
        "Payment amount must be greater than zero"
      );
      return;
    }


    if (Number(amount) > remainingAmount) {
      setError(
        `Payment amount cannot be greater than remaining amount ₹${remainingAmount.toFixed(
          2
        )}`
      );
      return;
    }


    try {
      setPaying(true);

      // -----------------------------------------------
      // CREATE PAYMENT + STRIPE PAYMENT INTENT
      // -----------------------------------------------

      const response = await api.post(
        "/payments/create",
        {
          booking_id: Number(
            selectedBooking
          ),
          amount: Number(amount),
          payment_type: paymentType,
        }
      );


      console.log(
        "Payment response:",
        response.data
      );


      // -----------------------------------------------
      // CLIENT SECRET
      // -----------------------------------------------

      if (!response.data.client_secret) {
        throw new Error(
          "Stripe client secret was not returned by the server."
        );
      }


      // -----------------------------------------------
      // SHOW STRIPE FORM
      // -----------------------------------------------

      setClientSecret(
        response.data.client_secret
      );

      setPaymentIntentId(
        response.data.stripe_payment_id
      );

      setPaymentBookingId(
        Number(selectedBooking)
      );


      setSuccess(
        "Payment created. Please complete your payment below."
      );
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          err.message ||
          "Failed to create payment"
      );
    } finally {
      setPaying(false);
    }
  };


  // ===================================================
  // PAYMENT SUCCESS
  // ===================================================

  const handlePaymentSuccess = async () => {
    setClientSecret("");
    setPaymentIntentId("");
    setPaymentBookingId("");

    setSelectedBooking("");
    setAmount("");
    setPaymentType("Advance");

    setError("");

    setSuccess(
      "Payment completed successfully."
    );

    // Refresh booking + payment history

    await fetchData();
  };


  // ===================================================
  // CANCEL STRIPE FORM
  // ===================================================

  const handleCancelStripe = () => {
    setClientSecret("");
    setPaymentIntentId("");
    setPaymentBookingId("");

    setError("");
    setSuccess("");
  };


  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div>

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Payments
        </h1>

        <p className="text-gray-600 mt-2">
          Make advance or balance payments for your bookings.
        </p>
      </div>


      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}


      {/* =================================================
          SUCCESS
      ================================================= */}

      {success && (
        <div className="bg-green-100 text-green-700 px-4 py-3 rounded-lg mb-6">
          {success}
        </div>
      )}


      {/* =================================================
          CREATE PAYMENT
      ================================================= */}

      {!clientSecret && (
        <div className="bg-white rounded-xl shadow p-6 mb-8">

          <h2 className="text-xl font-semibold text-gray-800 mb-5">
            Make Payment
          </h2>


          <form
            onSubmit={handleCreatePayment}
          >

            {/* -----------------------------------------
                BOOKING
            ----------------------------------------- */}

            <div className="mb-4">

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Booking
              </label>


              <select
                value={selectedBooking}
                onChange={
                  handleBookingChange
                }
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
              >

                <option value="">
                  Select Booking
                </option>


                {bookings
                  .filter(
                    (booking) =>
                      Number(
                        booking.remaining_amount
                      ) > 0 &&
                      booking.booking_status !==
                        "Cancelled"
                  )
                  .map((booking) => (

                    <option
                      key={booking.id}
                      value={booking.id}
                    >
                      Booking #{booking.id} — Remaining ₹
                      {Number(
                        booking.remaining_amount
                      ).toFixed(2)}
                    </option>

                  ))}

              </select>

            </div>


            {/* -----------------------------------------
                BOOKING SUMMARY
            ----------------------------------------- */}

            {selectedBooking && (
              <div className="bg-gray-50 rounded-lg p-4 mb-4">

                {(() => {

                  const booking =
                    bookings.find(
                      (item) =>
                        String(item.id) ===
                        String(selectedBooking)
                    );


                  if (!booking) {
                    return null;
                  }


                  return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                      <div>
                        <p className="text-sm text-gray-500">
                          Total Amount
                        </p>

                        <p className="font-semibold text-gray-800">
                          ₹
                          {Number(
                            booking.total_amount || 0
                          ).toFixed(2)}
                        </p>
                      </div>


                      <div>
                        <p className="text-sm text-gray-500">
                          Paid Amount
                        </p>

                        <p className="font-semibold text-green-600">
                          ₹
                          {Number(
                            booking.paid_amount || 0
                          ).toFixed(2)}
                        </p>
                      </div>


                      <div>
                        <p className="text-sm text-gray-500">
                          Remaining Amount
                        </p>

                        <p className="font-semibold text-orange-600">
                          ₹
                          {Number(
                            booking.remaining_amount || 0
                          ).toFixed(2)}
                        </p>
                      </div>

                    </div>
                  );

                })()}

              </div>
            )}


            {/* -----------------------------------------
                AMOUNT
            ----------------------------------------- */}

            <div className="mb-4">

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount
              </label>


              <input
                type="number"
                min="1"
                step="0.01"
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value)
                }
                placeholder="Enter amount"
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
              />

            </div>


            {/* -----------------------------------------
                PAYMENT TYPE
            ----------------------------------------- */}

            <div className="mb-5">

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Type
              </label>


              <select
                value={paymentType}
                onChange={(e) =>
                  setPaymentType(
                    e.target.value
                  )
                }
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5"
              >

                <option value="Advance">
                  Advance
                </option>


                <option value="Balance">
                  Balance
                </option>

              </select>

            </div>


            {/* -----------------------------------------
                CREATE PAYMENT BUTTON
            ----------------------------------------- */}

            <button
              type="submit"
              disabled={paying}
              className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {paying
                ? "Creating..."
                : "Create Payment"}
            </button>

          </form>

        </div>
      )}


      {/* =================================================
          STRIPE PAYMENT FORM
      ================================================= */}

      {clientSecret &&
        paymentIntentId &&
        paymentBookingId && (

          <div className="bg-white rounded-xl shadow p-6 mb-8">

            <h2 className="text-xl font-semibold text-gray-800 mb-5">
              Complete Payment
            </h2>


            <div className="bg-gray-50 rounded-lg p-4 mb-6">

              <p className="text-gray-700">
                <strong>
                  Booking:
                </strong>{" "}
                #{paymentBookingId}
              </p>


              <p className="text-gray-700 mt-2">
                <strong>
                  Amount:
                </strong>{" "}
                ₹
                {Number(
                  amount
                ).toFixed(2)}
              </p>


              <p className="text-gray-700 mt-2">
                <strong>
                  Payment Type:
                </strong>{" "}
                {paymentType}
              </p>

            </div>


            <Elements
              stripe={stripePromise}
              options={{
                clientSecret:
                  clientSecret,
              }}
            >

              <StripePaymentForm
                clientSecret={
                  clientSecret
                }
                bookingId={
                  paymentBookingId
                }
                paymentIntentId={
                  paymentIntentId
                }
                onPaymentSuccess={
                  handlePaymentSuccess
                }
                onCancel={
                  handleCancelStripe
                }
              />

            </Elements>

          </div>

        )}


      {/* =================================================
          PAYMENT HISTORY
      ================================================= */}

      <div className="bg-white rounded-xl shadow overflow-hidden">

        <div className="p-6 border-b">

          <h2 className="text-xl font-semibold text-gray-800">
            Payment History
          </h2>

        </div>


        {loading ? (

          <div className="p-6">

            <p className="text-gray-600">
              Loading payments...
            </p>

          </div>

        ) : payments.length === 0 ? (

          <div className="p-6">

            <p className="text-gray-500">
              No payments found.
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-gray-50">

                <tr>

                  <th className="py-3 px-6">
                    ID
                  </th>

                  <th className="py-3 px-6">
                    Booking ID
                  </th>

                  <th className="py-3 px-6">
                    Amount
                  </th>

                  <th className="py-3 px-6">
                    Payment Type
                  </th>

                  <th className="py-3 px-6">
                    Status
                  </th>

                  <th className="py-3 px-6">
                    Paid At
                  </th>

                </tr>

              </thead>


              <tbody>

                {payments.map(
                  (payment) => (

                    <tr
                      key={payment.id}
                      className="border-b hover:bg-gray-50"
                    >

                      <td className="py-4 px-6">
                        {payment.id}
                      </td>


                      <td className="py-4 px-6">
                        {payment.booking_id}
                      </td>


                      <td className="py-4 px-6">
                        ₹
                        {Number(
                          payment.amount || 0
                        ).toFixed(2)}
                      </td>


                      <td className="py-4 px-6">
                        {payment.payment_type}
                      </td>


                      <td className="py-4 px-6">

                        <span
                          className={`px-3 py-1 rounded-full text-sm ${
                            payment.status ===
                            "Paid"
                              ? "bg-green-100 text-green-700"
                              : payment.status ===
                                "Refunded"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {payment.status}
                        </span>

                      </td>


                      <td className="py-4 px-6">
                        {payment.paid_at
                          ? new Date(
                              payment.paid_at
                            ).toLocaleString()
                          : "-"}
                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default CustomerPayments;