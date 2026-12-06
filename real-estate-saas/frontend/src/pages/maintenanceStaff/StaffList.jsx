import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../layouts/MainLayout";
import {
  getStaff,
  deleteStaff,
} from "../../services/maintenanceStaffService";

const StaffList = () => {
  const navigate = useNavigate();

  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStaff();
  }, []);

  const loadStaff = async () => {
    try {
      const response = await getStaff();
      setStaff(response.data);
    } catch (error) {
      console.error("Failed to load staff", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this staff member?")) return;

    try {
      await deleteStaff(id);

      alert("Staff Deleted Successfully");

      loadStaff();

    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.detail ||
        "Delete failed."
      );
    }
  };

  return (
    <MainLayout>

      <div className="flex justify-between items-center mb-6">

        <h1 className="text-3xl font-bold">
          Maintenance Staff
        </h1>

        <button
          onClick={() => navigate("/maintenance-staff/create")}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          + Add Staff
        </button>

      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>
              <th className="text-left p-4">ID</th>
              <th className="text-left p-4">Name</th>
              <th className="text-left p-4">Phone</th>
              <th className="text-left p-4">Specialization</th>
              <th className="text-left p-4">Status</th>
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

            ) : staff.length === 0 ? (

              <tr>
                <td colSpan="6" className="text-center p-6">
                  No Staff Found
                </td>
              </tr>

            ) : (

              staff.map((member) => (

                <tr
                  key={member.id}
                  className="border-t"
                >

                  <td className="p-4">{member.id}</td>

                  <td className="p-4">{member.name}</td>

                  <td className="p-4">{member.phone}</td>

                  <td className="p-4">{member.specialization}</td>

                  <td className="p-4 capitalize">
                    {member.status}
                  </td>

                  <td className="p-4 space-x-2">

                    <button
                      onClick={() => navigate(`/maintenance-staff/${member.id}`)}
                      className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                    >
                      View
                    </button>

                    <button
                      onClick={() => navigate(`/maintenance-staff/edit/${member.id}`)}
                      className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(member.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                    >
                      Delete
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

export default StaffList;