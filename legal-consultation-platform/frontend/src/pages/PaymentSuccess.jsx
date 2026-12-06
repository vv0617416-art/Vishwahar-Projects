import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import api from "../services/api";

export default function PaymentSuccess() {

  const [searchParams] =
    useSearchParams();

  const [message, setMessage] =
    useState("Processing Payment...");

  useEffect(() => {

    const markInvoicePaid =
      async () => {

        try {

          const invoiceId =
            searchParams.get(
              "invoice_id"
            );

          if (!invoiceId) {

            setMessage(
              "Invoice ID Not Found"
            );

            return;

          }

          await api.put(
            `/payments/success/${invoiceId}`
          );

          setMessage(
            "Payment Successful"
          );

        } catch (err) {

          console.log(err);

          setMessage(
            "Payment Verification Failed"
          );

        }

      };

    markInvoicePaid();

  }, [searchParams]);

  return (

    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      <div className="bg-white p-10 rounded-lg shadow-lg text-center">

        <h1 className="text-3xl font-bold text-green-600 mb-4">

          {message}

        </h1>

        <p className="text-gray-600">

          Thank you for your payment.

        </p>

      </div>

    </div>

  );

}