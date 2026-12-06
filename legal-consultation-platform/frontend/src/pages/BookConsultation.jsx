import { useState, useEffect } from "react";

import Navbar from "../components/Navbar";
import api from "../services/api";

export default function BookConsultation() {

  const [lawyerId, setLawyerId] =
    useState("");

  const [lawyers, setLawyers] =
    useState([]);

  const [appointmentDate,
    setAppointmentDate] =
    useState("");

  useEffect(() => {

    fetchLawyers();

  }, []);

  const fetchLawyers =
    async () => {

      try {

        const res =
          await api.get(
            "/lawyers/"
          );

        setLawyers(
          res.data
        );

      } catch (err) {

        console.log(err);

      }

    };

  const bookConsultation =
    async () => {

      try {

        const token =
          localStorage.getItem(
            "token"
          );

        const res = await api.post(
          "/consultations",
          {
            lawyer_id:
              Number(lawyerId),

            appointment_date:
              appointmentDate
          },
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

        console.log(res.data);

        alert(
          "Consultation Booked"
        );

      } catch (err) {

        console.log("ERROR:", err);

        console.log(
          "RESPONSE:",
          err.response
        );

        console.log(
          "DATA:",
          err.response?.data
        );

        alert(
          JSON.stringify(
            err.response?.data ||
            "Booking Failed"
          )
        );

      }

    };

  return (
    <div>

      <Navbar />

      <div className="p-8 max-w-2xl mx-auto">

        <h1 className="text-3xl font-bold mb-6">
          Book Consultation
        </h1>

        <label className="block mb-2 font-semibold">
          Select Lawyer
        </label>

        <select
          value={lawyerId}
          onChange={(e) =>
            setLawyerId(
              e.target.value
            )
          }
          className="border p-3 rounded w-full mb-6"
        >

          <option value="">
            Select Lawyer
          </option>

          {
            lawyers.map(
              (lawyer) => (

                <option
                  key={lawyer.id}
                  value={lawyer.user_id}
                >
                  {lawyer.specialization}
                  {" - "}
                  {lawyer.experience}
                  Years
                  {" - ₹"}
                  {lawyer.consultation_fee}
                </option>

              )
            )
          }

        </select>

        {
          lawyerId && (

            <div className="bg-gray-100 p-4 rounded mb-6">

              {
                lawyers
                  .filter(
                    (lawyer) =>
                      lawyer.user_id ===
                      Number(
                        lawyerId
                      )
                  )
                  .map(
                    (lawyer) => (

                      <div
                        key={lawyer.id}
                      >

                        <p>
                          <strong>
                            Specialization:
                          </strong>
                          {" "}
                          {
                            lawyer.specialization
                          }
                        </p>

                        <p>
                          <strong>
                            Experience:
                          </strong>
                          {" "}
                          {
                            lawyer.experience
                          }
                          {" "}
                          Years
                        </p>

                        <p>
                          <strong>
                            Fee:
                          </strong>
                          {" "}
                          ₹
                          {
                            lawyer.consultation_fee
                          }
                        </p>

                      </div>

                    )
                  )
              }

            </div>

          )
        }

        <label className="block mb-2 font-semibold">
          Appointment Date
        </label>

        <input
          type="datetime-local"
          value={appointmentDate}
          onChange={(e) =>
            setAppointmentDate(
              e.target.value
            )
          }
          className="border p-3 rounded w-full mb-6"
        />

        <button
          onClick={
            bookConsultation
          }
          className="bg-blue-600 text-white px-6 py-3 rounded"
        >
          Book Consultation
        </button>

      </div>

    </div>
  );
}