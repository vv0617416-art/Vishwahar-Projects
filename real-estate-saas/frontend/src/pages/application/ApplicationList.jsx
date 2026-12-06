import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import {
  getApplications,
  approveApplication,
  rejectApplication,
} from "../../services/applicationService";

const ApplicationList = () => {
  const navigate = useNavigate();

  const role = localStorage.getItem("role");

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      const response = await getApplications();
      setApplications(response.data);
    } catch (error) {
      console.error("Failed to load applications", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    const confirmApprove = window.confirm(
      "Are you sure you want to approve this application?"
    );

    if (!confirmApprove) return;

    try {
      await approveApplication(id);

      alert("Application Approved Successfully");

      loadApplications();
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to approve application."
      );
    }
  };

  const handleReject = async (id) => {
    const confirmReject = window.confirm(
      "Are you sure you want to reject this application?"
    );

    if (!confirmReject) return;

    try {
      await rejectApplication(id);

      alert("Application Rejected Successfully");

      loadApplications();
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to reject application."
      );
    }
  };

  return (
    <MainLayout>
      <div className="flex justify-between items-center mb-6">

        <h1 className="text-3xl font-bold">
          Rental Applications
        </h1>

        {/* Tenant மட்டும் Apply Rental button பார்க்கலாம் */}

        {role === "tenant" && (
          <button
            onClick={() => navigate("/applications/create")}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            + Apply Rental
          </button>
        )}

      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>
              <th className="text-left p-4">ID</th>
              <th className="text-left p-4">Property ID</th>
              <th className="text-left p-4">Tenant ID</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Submitted At</th>
              <th className="text-left p-4">Actions</th>
            </tr>

          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td colSpan="6" className="text-center p-6">
                  Loading...
                </td>
              </tr>

            ) : applications.length === 0 ? (

              <tr>
                <td colSpan="6" className="text-center p-6">
                  No Applications Found
                </td>
              </tr>

            ) : (

              applications.map((application) => (

                <tr
                  key={application.id}
                  className="border-t"
                >
                  <td className="p-4">
                    {application.id}
                  </td>

                  <td className="p-4">
                    {application.property_id}
                  </td>

                  <td className="p-4">
                    {application.tenant_id}
                  </td>

                  <td className="p-4 capitalize">
                    {application.application_status}
                  </td>

                  <td className="p-4">
                    {new Date(application.submitted_at).toLocaleDateString()}
                  </td>

                  <td className="p-4 space-x-2">

                    {/* Owner மட்டும் Approve / Reject button பார்க்கலாம் */}

                    {role === "owner" &&
                      application.application_status === "pending" && (
                      <>
                        <button
                          onClick={() => handleApprove(application.id)}
                          className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                        >
                          Approve
                        </button>

                        <button
                          onClick={() => handleReject(application.id)}
                          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {application.application_status === "approved" && (
                      <span className="text-green-600 font-semibold">
                        Approved
                      </span>
                    )}

                    {application.application_status === "rejected" && (
                      <span className="text-red-600 font-semibold">
                        Rejected
                      </span>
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

export default ApplicationList;