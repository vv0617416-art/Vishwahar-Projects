import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import api from "../services/api";

export default function Consultations() {

  const [consultations, setConsultations] =
    useState([]);

  const [role, setRole] =
    useState("");

  useEffect(() => {

    fetchConsultations();

  }, []);

  const fetchConsultations = async () => {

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
          ? "/consultations/lawyer"
          : "/consultations/my";

      const res = await api.get(
        endpoint,
        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      setConsultations(
        res.data
      );

    } catch (err) {

      console.log(err);

    }

  };

  const acceptConsultation = async (id) => {

    try {

      const token =
        localStorage.getItem("token");

      await api.put(
        `/consultations/${id}/accept`,
        {},
        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      alert(
        "Consultation Accepted"
      );

      fetchConsultations();

    } catch (err) {

      console.log(err);

      alert(
        "Accept Failed"
      );

    }

  };

  const rejectConsultation = async (id) => {

    try {

      const token =
        localStorage.getItem("token");

      await api.put(
        `/consultations/${id}/reject`,
        {},
        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      alert(
        "Consultation Rejected"
      );

      fetchConsultations();

    } catch (err) {

      console.log(err);

      alert(
        "Reject Failed"
      );

    }

  };

  return (
    <div>

      <Navbar />

      <div className="p-8">

        <h1 className="text-3xl font-bold mb-6">
          Consultations
        </h1>

        {
          consultations.map(
            (item) => (

              <div
                key={item.id}
                className="border p-4 rounded mb-4"
              >

                <p>
                  ID: {item.id}
                </p>

                <p>
                  Status:
                  {" "}

                  <span
                    className={
                      item.status === "accepted"
                        ? "text-green-600 font-bold"
                        : item.status === "rejected"
                        ? "text-red-600 font-bold"
                        : "text-yellow-600 font-bold"
                    }
                  >
                    {item.status}
                  </span>

                </p>

                <p>
                  Date:
                  {" "}
                  {item.appointment_date}
                </p>

                {
                  role === "lawyer" &&
                  item.status === "pending" && (

                    <div className="mt-3 flex gap-2">

                      <button
                        onClick={() =>
                          acceptConsultation(
                            item.id
                          )
                        }
                        className="bg-green-600 text-white px-3 py-2 rounded"
                      >
                        Accept
                      </button>

                      <button
                        onClick={() =>
                          rejectConsultation(
                            item.id
                          )
                        }
                        className="bg-red-600 text-white px-3 py-2 rounded"
                      >
                        Reject
                      </button>

                    </div>

                  )
                }

              </div>

            )
          )
        }

      </div>

    </div>
  );
}