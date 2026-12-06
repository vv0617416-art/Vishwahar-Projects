import { useEffect, useState } from "react";

import MainLayout from "../../layouts/MainLayout";
import { getMyRequests } from "../../services/maintenanceRequestService";

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMyRequests();
  }, []);

  const loadMyRequests = async () => {
    try {
      const response = await getMyRequests();
      setRequests(response.data);
    } catch (error) {
      console.error("Failed to load requests", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        My Maintenance Requests
      </h1>

      <div className="bg-white rounded-lg shadow overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>
              <th className="text-left p-4">ID</th>
              <th className="text-left p-4">Property</th>
              <th className="text-left p-4">Issue</th>
              <th className="text-left p-4">Priority</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Assigned Staff</th>
            </tr>

          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td colSpan="6" className="text-center p-6">
                  Loading...
                </td>
              </tr>

            ) : requests.length === 0 ? (

              <tr>
                <td colSpan="6" className="text-center p-6">
                  No Maintenance Requests Found
                </td>
              </tr>

            ) : (

              requests.map((request) => (

                <tr
                  key={request.id}
                  className="border-t"
                >

                  <td className="p-4">
                    {request.id}
                  </td>

                  <td className="p-4">
                    {request.property_id}
                  </td>

                  <td className="p-4">
                    {request.issue_title}
                  </td>

                  <td className="p-4 capitalize">
                    {request.priority}
                  </td>

                  <td className="p-4 capitalize">
                    {request.status}
                  </td>

                  <td className="p-4">
                    {request.assigned_staff_id ?? "Not Assigned"}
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

export default MyRequests;