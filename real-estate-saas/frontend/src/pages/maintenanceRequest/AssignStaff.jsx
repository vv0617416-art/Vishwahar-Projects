import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import { assignStaff } from "../../services/maintenanceRequestService";

const AssignStaff = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [staffId, setStaffId] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await assignStaff(id, {
        staff_id: Number(staffId),
      });

      alert("Staff Assigned Successfully");

      navigate("/maintenance-requests");

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Failed to assign staff."
      );
    }
  };

  return (
    <MainLayout>

      <h1 className="text-3xl font-bold mb-6">
        Assign Maintenance Staff
      </h1>

      <div className="bg-white rounded-lg shadow p-6 max-w-xl">

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          <div>

            <label className="block mb-2 font-semibold">
              Staff ID
            </label>

            <input
              type="number"
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              placeholder="Enter Staff ID"
              className="w-full border rounded-lg p-3"
              required
            />

          </div>

          <button
            type="submit"
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
          >
            Assign Staff
          </button>

        </form>

      </div>

    </MainLayout>
  );
};

export default AssignStaff;