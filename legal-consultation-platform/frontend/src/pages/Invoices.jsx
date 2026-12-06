import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import api from "../services/api";

export default function Invoices() {

  const [invoices, setInvoices] =
    useState([]);

  const [role, setRole] =
    useState("");

  useEffect(() => {

    fetchInvoices();

  }, []);

  const fetchInvoices = async () => {

    try {

      const token =
        localStorage.getItem("token");

      const payload = JSON.parse(
        atob(
          token.split(".")[1]
        )
      );

      setRole(
        payload.role
      );

      const endpoint =
        payload.role === "lawyer"
          ? "/invoices/lawyer"
          : "/invoices/my";

      const res = await api.get(
        endpoint,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setInvoices(
        res.data
      );

    } catch (err) {

      console.log(err);

    }

  };

  const payInvoice = async (
    invoiceId
  ) => {

    try {

      const token =
        localStorage.getItem(
          "token"
        );

      const res = await api.post(
        `/payments/checkout/${invoiceId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (
        res.data.checkout_url
      ) {

        window.location.href =
          res.data.checkout_url;

      }

    } catch (err) {

      console.log(err);

      alert(
        err.response?.data?.detail ||
        "Payment Failed"
      );

    }

  };

  return (
    <div className="min-h-screen bg-gray-100">

      <Navbar />

      <div className="max-w-7xl mx-auto p-8">

        <h1 className="text-3xl font-bold mb-6">
          Invoices
        </h1>

        {
          invoices.length === 0 ? (

            <div className="bg-white p-6 rounded-lg shadow">

              <p>
                No Invoices Found
              </p>

            </div>

          ) : (

            invoices.map(
              (item) => (

                <div
                  key={item.id}
                  className="bg-white p-6 rounded-lg shadow mb-4"
                >

                  <p className="mb-2">
                    <strong>
                      Invoice ID:
                    </strong>
                    {" "}
                    {item.id}
                  </p>

                  <p className="mb-2">
                    <strong>
                      Amount:
                    </strong>
                    {" "}
                    ₹{item.amount}
                  </p>

                  <p className="mb-2">
                    <strong>
                      Status:
                    </strong>
                    {" "}

                    <span
                      className={
                        item.status ===
                        "paid"
                          ? "text-green-600 font-bold"
                          : "text-red-600 font-bold"
                      }
                    >
                      {item.status}
                    </span>

                  </p>

                  {
                    role !==
                      "lawyer" &&
                    item.status ===
                      "pending" && (

                      <button
                        onClick={() =>
                          payInvoice(
                            item.id
                          )
                        }
                        className="bg-green-600 text-white px-4 py-2 rounded mt-3"
                      >
                        Pay Now
                      </button>

                    )
                  }

                </div>

              )
            )

          )
        }

      </div>

    </div>
  );
}