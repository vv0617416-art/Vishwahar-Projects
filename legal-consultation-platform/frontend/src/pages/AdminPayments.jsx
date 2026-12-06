import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import api from "../services/api";

export default function AdminPayments() {

  const [payments, setPayments] =
    useState([]);

  useEffect(() => {

    fetchPayments();

  }, []);

  const fetchPayments = async () => {

    try {

      const token =
        localStorage.getItem(
          "token"
        );

      const res = await api.get(
        "/admin/payments",
        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      setPayments(
        res.data
      );

    } catch (err) {

      console.log(err);

    }

  };

  return (
    <div>

      <Navbar />

      <div className="p-8">

        <h1 className="text-3xl font-bold mb-6">
          All Payments
        </h1>

        {
          payments.length === 0 ? (

            <p>
              No Payments Found
            </p>

          ) : (

            payments.map(
              (item) => (

                <div
                  key={item.id}
                  className="border p-4 rounded mb-4"
                >

                  <p>
                    Invoice ID:
                    {" "}
                    {item.id}
                  </p>

                  <p>
                    Client ID:
                    {" "}
                    {item.client_id}
                  </p>

                  <p>
                    Amount:
                    {" "}
                    ₹{item.amount}
                  </p>

                  <p>
                    Status:
                    {" "}
                    {item.status}
                  </p>

                </div>

              )
            )

          )
        }

      </div>

    </div>
  );
}