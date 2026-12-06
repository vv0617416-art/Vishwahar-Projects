import { useState } from "react";

import Navbar from "../components/Navbar";
import api from "../services/api";

export default function CreateCase() {

  const [consultationId,
    setConsultationId] =
    useState("");

  const [title,
    setTitle] =
    useState("");

  const [description,
    setDescription] =
    useState("");

  const createCase =
    async () => {

      try {

        const token =
          localStorage.getItem(
            "token"
          );

        await api.post(
          "/cases",
          {
            consultation_id:
              Number(
                consultationId
              ),
            title,
            description
          },
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

        alert(
          "Case Created"
        );

      } catch (err) {

        console.log(err);

        alert(
          "Case Creation Failed"
        );

      }

    };

  return (
    <div>

      <Navbar />

      <div className="p-8">

        <h1 className="text-3xl font-bold mb-6">
          Create Case
        </h1>

        <input
          type="number"
          placeholder="Consultation ID"
          value={consultationId}
          onChange={(e) =>
            setConsultationId(
              e.target.value
            )
          }
          className="border p-2 block mb-4"
        />

        <input
          placeholder="Case Title"
          value={title}
          onChange={(e) =>
            setTitle(
              e.target.value
            )
          }
          className="border p-2 block mb-4"
        />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) =>
            setDescription(
              e.target.value
            )
          }
          className="border p-2 block mb-4"
        />

        <button
          onClick={
            createCase
          }
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Create Case
        </button>

      </div>

    </div>
  );
}