import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

const CheckoutForm = ({ clientSecret, token, course }) => {
  const stripe = useStripe();
  const elements = useElements();

  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const handlePayment = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setLoading(true);

    const card = elements.getElement(CardElement);

    try {
      const result = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: card,
          },
        }
      );

      if (result.error) {
        alert(result.error.message);
        setLoading(false);
        return;
      }

      if (result.paymentIntent.status === "succeeded") {
        try {
          await axios.post(
            "http://127.0.0.1:8000/payments/confirm",
            {
              payment_intent_id: result.paymentIntent.id,
            },
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          alert("Payment Successful!");

          setLoading(false);

          navigate("/student/my-courses");

        } catch (err) {
          console.error(err);
          alert(
            err.response?.data?.detail ||
            "Payment confirmation failed."
          );
        }
      }

      setLoading(false);

    } catch (error) {
      console.error(error);
      alert("Payment failed.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handlePayment} className="max-w-lg">

      <CardElement
        className="border rounded p-4"
      />

      <button
        type="submit"
        disabled={!stripe || loading}
        className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold"
      >
        {loading ? "Processing..." : `Pay ₹${course?.price ?? ""}`}
      </button>

    </form>
  );
};

const StripeCheckout = () => {

  const { courseId } = useParams();

  const [clientSecret, setClientSecret] = useState("");

  const [stripePromise, setStripePromise] = useState(null);

  const [course, setCourse] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => {

    createPaymentIntent();

  }, [courseId]);

  const createPaymentIntent = async () => {

    try {

      const res = await axios.post(
        "http://127.0.0.1:8000/payments/create-intent",
        {
          course_id: Number(courseId),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setClientSecret(res.data.client_secret);

      setStripePromise(
        loadStripe(res.data.publishable_key)
      );

      setCourse(res.data.course);

    } catch (err) {

      console.error(err);

      alert("Unable to initialize payment.");

    }

  };

  if (!clientSecret || !stripePromise) {

    return <h2>Loading Payment...</h2>;

  }

  return (

    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-8">

      <h1 className="text-3xl font-bold mb-6">
        Stripe Payment
      </h1>

      {course && (
        <div className="mb-8 border rounded-lg p-5 bg-gray-50">

          <h2 className="text-xl font-semibold">
            {course.title}
          </h2>

          <p className="text-gray-600 mt-2">
            {course.description}
          </p>

          <hr className="my-4" />

          <div className="flex justify-between">
            <span>Course Fee</span>
            <span>₹{course.price}</span>
          </div>

          <div className="flex justify-between">
            <span>Tax</span>
            <span>₹0</span>
          </div>

          <hr className="my-3" />

          <div className="flex justify-between text-xl font-bold">
            <span>Total</span>
            <span>₹{course.price}</span>
          </div>

        </div>
      )}

      <Elements
        stripe={stripePromise}
        options={{
          clientSecret,
        }}
      >
        <CheckoutForm
          clientSecret={clientSecret}
          token={token}
          course={course}
        />
      </Elements>

    </div>

  );

};

export default StripeCheckout;