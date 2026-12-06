import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import { getRegistrationById } from "../services/registration";
import { createCheckoutSession } from "../services/payment";


const Checkout = () => {
  const { registrationId } = useParams();
  const navigate = useNavigate();

  const [registration, setRegistration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);


  useEffect(() => {
    loadRegistration();
  }, [registrationId]);


  const loadRegistration = async () => {
    try {
      setLoading(true);

      const data = await getRegistrationById(
        registrationId
      );

      setRegistration(data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to load registration"
      );
    } finally {
      setLoading(false);
    }
  };


  const handlePayment = async () => {
    try {
      setProcessing(true);

      const data = await createCheckoutSession(
        Number(registrationId)
      );

      if (data?.checkout_url) {
        window.location.href =
          data.checkout_url;
        return;
      }

      if (data?.url) {
        window.location.href = data.url;
        return;
      }

      toast.error(
        "Payment checkout URL was not received"
      );

    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
          "Failed to start payment"
      );
    } finally {
      setProcessing(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">

        <div className="text-center">

          <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mx-auto" />

          <p className="text-sm text-gray-500 mt-4">
            Loading checkout...
          </p>

        </div>

      </div>
    );
  }


  if (!registration) {
    return (
      <div className="min-h-screen bg-gray-100">

        <main className="w-full px-8 py-10">

          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-10 text-center">

            <h2 className="text-xl font-semibold text-gray-800">
              Registration not found
            </h2>

            <button
              onClick={() =>
                navigate("/registrations")
              }
              className="mt-5 h-10 px-5 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              Back to Registrations
            </button>

          </div>

        </main>

      </div>
    );
  }


  const workshop =
    registration.workshop || {};

  const workshopTitle =
    workshop.title ||
    registration.workshop_title ||
    `Workshop #${registration.workshop_id}`;

  const price =
    workshop.price ??
    registration.amount ??
    registration.price ??
    0;


  return (
    <div className="min-h-screen bg-gray-100">

      {/* Page Header */}

      <div className="bg-white border-b border-gray-200">

        <div className="w-full px-8 py-7">

          <h1 className="text-3xl font-bold text-gray-900">
            Checkout
          </h1>

          <p className="text-gray-500 mt-1">
            Complete your payment to confirm your
            workshop registration.
          </p>

        </div>

      </div>


      <main className="w-full px-8 py-8">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Registration Details */}

          <div className="lg:col-span-2">

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">

              <div className="px-6 py-5 border-b border-gray-200">

                <h2 className="text-xl font-semibold text-gray-900">
                  Registration Details
                </h2>

              </div>


              <div className="p-6">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  <div>

                    <p className="text-xs text-gray-500">
                      Registration ID
                    </p>

                    <p className="text-sm font-semibold text-gray-800 mt-1">
                      #{registration.id}
                    </p>

                  </div>


                  <div>

                    <p className="text-xs text-gray-500">
                      Registration Status
                    </p>

                    <span className="inline-flex mt-1 px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-semibold capitalize">
                      {registration.status}
                    </span>

                  </div>


                  <div className="md:col-span-2">

                    <p className="text-xs text-gray-500">
                      Workshop
                    </p>

                    <p className="text-lg font-semibold text-gray-900 mt-1">
                      {workshopTitle}
                    </p>

                  </div>


                  {workshop.speaker && (
                    <div>

                      <p className="text-xs text-gray-500">
                        Speaker
                      </p>

                      <p className="text-sm font-semibold text-gray-800 mt-1">
                        {workshop.speaker}
                      </p>

                    </div>
                  )}


                  {workshop.date && (
                    <div>

                      <p className="text-xs text-gray-500">
                        Date
                      </p>

                      <p className="text-sm font-semibold text-gray-800 mt-1">
                        {workshop.date}
                      </p>

                    </div>
                  )}

                </div>

              </div>

            </div>


            {/* Payment Information */}

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm mt-6">

              <div className="px-6 py-5 border-b border-gray-200">

                <h2 className="text-xl font-semibold text-gray-900">
                  Payment
                </h2>

              </div>


              <div className="p-6">

                <div className="border border-gray-200 rounded-md p-5">

                  <div className="flex items-center justify-between">

                    <div>

                      <p className="text-sm font-medium text-gray-800">
                        Secure Stripe Checkout
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        You will be redirected to Stripe
                        to complete your payment.
                      </p>

                    </div>

                  </div>

                </div>


                <div className="flex items-center gap-3 mt-5">

                  <button
                    onClick={handlePayment}
                    disabled={processing}
                    className="h-11 px-6 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition disabled:bg-blue-300"
                  >
                    {processing
                      ? "Redirecting..."
                      : "Proceed to Payment"}
                  </button>


                  <button
                    onClick={() =>
                      navigate(
                        `/registrations/${registrationId}`
                      )
                    }
                    className="h-11 px-5 rounded-md bg-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-300 transition"
                  >
                    Back
                  </button>

                </div>

              </div>

            </div>

          </div>


          {/* Order Summary */}

          <div>

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">

              <div className="px-6 py-5 border-b border-gray-200">

                <h2 className="text-xl font-semibold text-gray-900">
                  Order Summary
                </h2>

              </div>


              <div className="p-6">

                <p className="text-sm text-gray-500">
                  Workshop
                </p>

                <p className="text-base font-semibold text-gray-900 mt-1">
                  {workshopTitle}
                </p>


                <div className="border-t border-gray-200 mt-5 pt-5">

                  <div className="flex items-center justify-between">

                    <span className="text-sm text-gray-600">
                      Registration Fee
                    </span>

                    <span className="text-sm font-semibold text-gray-900">
                      ₹{price}
                    </span>

                  </div>


                  <div className="flex items-center justify-between mt-4">

                    <span className="text-base font-semibold text-gray-900">
                      Total
                    </span>

                    <span className="text-xl font-bold text-gray-900">
                      ₹{price}
                    </span>

                  </div>

                </div>


                <div className="mt-6 bg-gray-50 border border-gray-200 rounded-md p-4">

                  <p className="text-xs text-gray-600 leading-5">
                    Your registration will be confirmed
                    only after the payment is successfully
                    completed.
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
};


export default Checkout;