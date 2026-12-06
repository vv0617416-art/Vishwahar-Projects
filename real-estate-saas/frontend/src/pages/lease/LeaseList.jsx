import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";

import {
  getLeases,
  getMyLeases,
  terminateLease,
} from "../../services/leaseService";

const LeaseList = () => {
  const navigate = useNavigate();

  const role = localStorage.getItem("role");

  const [leases, setLeases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeases();
  }, []);

  const loadLeases = async () => {
    try {
      let response;

      if (role === "tenant") {
        response = await getMyLeases();
      } else {
        response = await getLeases();
      }

      setLeases(response.data);
    } catch (error) {
      console.error("Failed to load leases", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTerminate = async (leaseId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to terminate this lease?"
    );

    if (!confirmDelete) return;

    try {
      await terminateLease(leaseId);

      alert("Lease Terminated Successfully");

      loadLeases();
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
          "Failed to terminate lease."
      );
    }
  };

  return (
    <MainLayout>

      <div className="flex justify-between items-center mb-6">

        <h1 className="text-3xl font-bold">
          {role === "tenant" ? "My Leases" : "Leases"}
        </h1>

        {role === "owner" && (
          <button
            onClick={() => navigate("/leases/create")}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            + Create Lease
          </button>
        )}

      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>
              <th className="text-left p-4">Lease ID</th>
              <th className="text-left p-4">Property ID</th>
              <th className="text-left p-4">Tenant ID</th>
              <th className="text-left p-4">Start Date</th>
              <th className="text-left p-4">End Date</th>
              <th className="text-left p-4">Monthly Rent</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Actions</th>
            </tr>

          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td colSpan="8" className="text-center p-6">
                  Loading...
                </td>
              </tr>

            ) : leases.length === 0 ? (

              <tr>
                <td colSpan="8" className="text-center p-6">
                  No Leases Found
                </td>
              </tr>

            ) : (

              leases.map((lease) => (

                <tr
                  key={lease.id}
                  className="border-t"
                >

                  <td className="p-4">{lease.id}</td>

                  <td className="p-4">{lease.property_id}</td>

                  <td className="p-4">{lease.tenant_id}</td>

                  <td className="p-4">{lease.start_date}</td>

                  <td className="p-4">{lease.end_date}</td>

                  <td className="p-4">
                    ₹ {lease.monthly_rent}
                  </td>

                  <td className="p-4 capitalize">
                    {lease.status}
                  </td>

                  <td className="p-4 space-x-2">

                    <button
                      onClick={() =>
                        navigate(`/leases/${lease.id}`)
                      }
                      className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                    >
                      View
                    </button>

                    {role === "owner" && (
                      <>
                        <button
                          onClick={() =>
                            navigate(`/leases/${lease.id}/renew`)
                          }
                          className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                        >
                          Renew
                        </button>

                        <button
                          onClick={() =>
                            handleTerminate(lease.id)
                          }
                          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                        >
                          Terminate
                        </button>
                      </>
                    )}

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

    </MainLayout>
  );
};

export default LeaseList;