import { useState } from "react";

import Navbar from "../components/Navbar";
import api from "../services/api";

export default function CreateInvoice() {

  const [caseId, setCaseId] =
    useState("");

  const [amount, setAmount] =
    useState("");

  const createInvoice =
    async () => {

      try {

        const token =
          localStorage.getItem(
            "token"
          );

        await api.post(
          "/invoices",
          {
            case_id:
              Number(caseId),
            amount:
              Number(amount)
          },
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

        alert(
          "Invoice Created"
        );

      } catch (err) {

        console.log(err);

        alert(
          "Invoice Creation Failed"
        );

      }

    };

  return (
    <div>

      <Navbar />

      <div className="p-8">

        <h1 className="text-3xl font-bold mb-6">
          Create Invoice
        </h1>

        <input
          type="number"
          placeholder="Case ID"
          value={caseId}
          onChange={(e) =>
            setCaseId(
              e.target.value
            )
          }
          className="border p-2 block mb-4"
        />

        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) =>
            setAmount(
              e.target.value
            )
          }
          className="border p-2 block mb-4"
        />

        <button
          onClick={
            createInvoice
          }
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Create Invoice
        </button>

      </div>

    </div>
  );
}