import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import api from "../services/api";


function SubscriptionSuccess() {

  const [searchParams] = useSearchParams();

  const [loading, setLoading] = useState(true);

  const [success, setSuccess] = useState(false);

  const [message, setMessage] = useState(
    "Verifying payment..."
  );


  // =====================================================
  // Verify Stripe Payment
  // =====================================================

  useEffect(() => {

    const verifyPayment = async () => {

      const sessionId =
        searchParams.get("session_id");


      // -------------------------------------------------
      // Session ID missing
      // -------------------------------------------------

      if (!sessionId) {

        setMessage(
          "Payment session not found"
        );

        setLoading(false);

        return;
      }


      // -------------------------------------------------
      // Verify with Backend
      // -------------------------------------------------

      try {

        const response = await api.get(
          `/subscriptions/verify-session?session_id=${encodeURIComponent(sessionId)}`
        );


        setSuccess(true);

        setMessage(
          response.data.message ||
          "Subscription activated successfully"
        );


      } catch (error) {

        console.error(error);

        setSuccess(false);

        setMessage(
          error.response?.data?.detail ||
          "Payment verification failed"
        );

      } finally {

        setLoading(false);

      }

    };


    verifyPayment();

  }, [searchParams]);


  return (

    <div className="content">

      <div className="subscription-card">


        {/* =================================================
            Loading
        ================================================= */}

        {loading && (

          <>

            <h1>
              Verifying Payment...
            </h1>

            <p>
              Please wait while we verify your
              Stripe payment.
            </p>

          </>

        )}


        {/* =================================================
            Success
        ================================================= */}

        {!loading && success && (

          <>

            <h1>
              Payment Successful 🎉
            </h1>

            <p>
              {message}
            </p>

            <p>
              Your subscription is now active.
            </p>

            <Link to="/subscription">
              Go to Subscription
            </Link>

          </>

        )}


        {/* =================================================
            Failed
        ================================================= */}

        {!loading && !success && (

          <>

            <h1>
              Payment Verification Failed
            </h1>

            <p>
              {message}
            </p>

            <Link to="/subscription">
              Go to Subscription
            </Link>

          </>

        )}

      </div>

    </div>

  );

}


export default SubscriptionSuccess;