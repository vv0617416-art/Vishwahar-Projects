import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import {
  getRequests,
  closeRequest,
} from "../../services/maintenanceRequestService";

const RequestList = () => {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const response = await getRequests();
      setRequests(response.data);
    } catch (error) {
      console.error("Failed to load requests", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = async (id) => {
    if (!window.confirm("Close this request?")) return;

    try {
      await closeRequest(id);

      alert("Request Closed Successfully");

      loadRequests();
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to close request."
      );
    }
  };

  return (
    <MainLayout>

      <div className="flex justify-between items-center mb-6">

        <h1 className="text-3xl font-bold">
          Maintenance Requests
        </h1>

        <button
          onClick={() => navigate("/maintenance-requests/create")}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          + Create Request
        </button>

      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>
              <th className="text-left p-4">ID</th>
              <th className="text-left p-4">Property</th>
              <th className="text-left p-4">Issue</th>
              <th className="text-left p-4">Priority</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Staff</th>
              <th className="text-left p-4">Actions</th>
            </tr>

          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td colSpan="7" className="text-center p-6">
                  Loading...
                </td>
              </tr>

            ) : requests.length === 0 ? (

              <tr>
                <td colSpan="7" className="text-center p-6">
                  No Requests Found
                </td>
              </tr>

            ) : (

              requests.map((request) => (

                <tr
                  key={request.id}
                  className="border-t"
                >

                  <td className="p-4">{request.id}</td>

                  <td className="p-4">{request.property_id}</td>

                  <td className="p-4">{request.issue_title}</td>

                  <td className="p-4 capitalize">
                    {request.priority}
                  </td>

                  <td className="p-4 capitalize">
                    {request.status}
                  </td>

                  <td className="p-4">
                    {request.assigned_staff_id ?? "-"}
                  </td>

                  <td className="p-4 space-x-2">

                    <button
                      onClick={() =>
                        navigate(`/maintenance-requests/${request.id}/assign`)
                      }
                      className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                    >
                      Assign
                    </button>

                    <button
                      onClick={() =>
                        navigate(`/maintenance-requests/${request.id}/status`)
                      }
                      className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                    >
                      Status
                    </button>

                    <button
                      onClick={() => handleClose(request.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                    >
                      Close
                    </button>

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

export default RequestList;