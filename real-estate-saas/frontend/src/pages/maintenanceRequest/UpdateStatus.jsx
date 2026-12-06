import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import { updateRequestStatus } from "../../services/maintenanceRequestService";

const UpdateStatus = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState("pending");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await updateRequestStatus(id, {
        status,
      });

      alert("Request Status Updated Successfully");

      navigate("/maintenance-requests");

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to update request status."
      );
    }
  };

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Update Request Status
      </h1>

      <div className="bg-white rounded-lg shadow p-6 max-w-xl">

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>

            <label className="block mb-2 font-semibold">
              Request Status
            </label>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full border rounded-lg p-3"
            >
              <option value="pending">Pending</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="closed">Closed</option>
            </select>

          </div>

          <button
            type="submit"
            className="bg-yellow-500 text-white px-6 py-3 rounded-lg hover:bg-yellow-600"
          >
            Update Status
          </button>

        </form>

      </div>

    </MainLayout>
  );
};

export default UpdateStatus;