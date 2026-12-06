import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function InstructorAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const res = await api.get("/assignments/");
      setAssignments(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load assignments"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAssignment = () => {
    navigate("/instructor/assignments/create");
  };

  const handleReview = (id) => {
    navigate(`/instructor/assignments/${id}`);
  };

  const handleEdit = (id) => {
    navigate(`/instructor/assignments/edit/${id}`);
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this assignment?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/assignments/${id}`);

      toast.success("Assignment deleted successfully");

      fetchAssignments();
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to delete assignment"
      );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <h2 className="text-2xl font-bold">
          Loading...
        </h2>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">

      <div className="flex justify-between items-center mb-6">

        <h1 className="text-3xl font-bold">
          My Assignments
        </h1>

        <button
          onClick={handleCreateAssignment}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
        >
          + Create Assignment
        </button>

      </div>

      <div className="overflow-x-auto">

        <table className="min-w-full border">

          <thead className="bg-gray-100">

            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Title</th>
              <th className="border p-3">Course</th>
              <th className="border p-3">Due Date</th>
              <th className="border p-3">Marks</th>
              <th className="border p-3">Actions</th>
            </tr>

          </thead>

          <tbody>

            {assignments.length > 0 ? (
              assignments.map((assignment) => (
                <tr
                  key={assignment.id}
                  className="hover:bg-gray-50"
                >
                  <td className="border p-3">
                    {assignment.id}
                  </td>

                  <td className="border p-3">
                    {assignment.title}
                  </td>

                  <td className="border p-3">
                    {assignment.course_name ||
                      assignment.course_id}
                  </td>

                  <td className="border p-3">
                    {assignment.due_date}
                  </td>

                  <td className="border p-3">
                    {assignment.total_marks}
                  </td>

                  <td className="border p-3 space-x-2">

                    <button
                      onClick={() =>
                        handleReview(
                          assignment.id
                        )
                      }
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded"
                    >
                      Details
                    </button>

                    <button
                      onClick={() =>
                        handleEdit(
                          assignment.id
                        )
                      }
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-2 rounded"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        handleDelete(
                          assignment.id
                        )
                      }
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded"
                    >
                      Delete
                    </button>

                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="6"
                  className="text-center py-6 text-gray-500"
                >
                  No Assignments Found
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default InstructorAssignments;