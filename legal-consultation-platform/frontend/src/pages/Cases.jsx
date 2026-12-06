import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import api from "../services/api";

export default function Cases() {

  const [cases, setCases] =
    useState([]);

  const [statusMap, setStatusMap] =
    useState({});

  const [role, setRole] =
    useState("");

  useEffect(() => {

    fetchCases();

  }, []);

  const fetchCases = async () => {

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
          ? "/cases/assigned"
          : "/cases/my";

      const res = await api.get(
        endpoint,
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

  const updateStatus = async (
    caseId,
    status
  ) => {

    try {

      const token =
        localStorage.getItem(
          "token"
        );

      await api.put(
        `/cases/${caseId}/status`,
        {
          status
        },
        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      alert(
        "Status Updated"
      );

      fetchCases();

    } catch (err) {

      console.log(err);

      alert(
        "Update Failed"
      );

    }

  };

  return (
    <div>

      <Navbar />

      <div className="p-8">

        <h1 className="text-3xl font-bold mb-6">
          Cases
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
                    Status:
                    {" "}

                    <span
                      className={
                        item.status === "closed"
                          ? "text-red-600 font-bold"
                          : item.status === "resolved"
                          ? "text-green-600 font-bold"
                          : "text-blue-600 font-bold"
                      }
                    >
                      {item.status}
                    </span>

                  </p>

                  {
                    role === "lawyer" &&
                    item.status !== "closed" && (

                      <div className="mt-4 flex gap-2">

                        <select
                          className="border p-2 rounded"
                          value={
                            statusMap[item.id] ||
                            item.status
                          }
                          onChange={(e) =>
                            setStatusMap({
                              ...statusMap,
                              [item.id]:
                                e.target.value
                            })
                          }
                        >
                          <option value="open">
                            Open
                          </option>

                          <option value="under_review">
                            Under Review
                          </option>

                          <option value="in_progress">
                            In Progress
                          </option>

                          <option value="resolved">
                            Resolved
                          </option>

                          <option value="closed">
                            Closed
                          </option>

                        </select>

                        <button
                          onClick={() =>
                            updateStatus(
                              item.id,
                              statusMap[item.id] ||
                              item.status
                            )
                          }
                          className="bg-blue-600 text-white px-4 py-2 rounded"
                        >
                          Update Status
                        </button>

                      </div>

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