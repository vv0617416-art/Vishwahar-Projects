import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import api from "../services/api";

export default function AdminCases() {

  const [cases, setCases] =
    useState([]);

  useEffect(() => {

    fetchCases();

  }, []);

  const fetchCases = async () => {

    try {

      const token =
        localStorage.getItem(
          "token"
        );

      const res = await api.get(
        "/admin/cases",
        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      setCases(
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
          All Cases
        </h1>

        {
          cases.length === 0 ? (

            <p>
              No Cases Found
            </p>

          ) : (

            cases.map(
              (item) => (

                <div
                  key={item.id}
                  className="border p-4 rounded mb-4"
                >

                  <p>
                    Case ID: {item.id}
                  </p>

                  <p>
                    Title: {item.title}
                  </p>

                  <p>
                    Description:
                    {" "}
                    {item.description}
                  </p>

                  <p>
                    Client ID:
                    {" "}
                    {item.client_id}
                  </p>

                  <p>
                    Lawyer ID:
                    {" "}
                    {item.lawyer_id}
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