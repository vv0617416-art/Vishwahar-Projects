import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function StudentAssignments() {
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

  const handleSubmit = (id) => {
    navigate(`/student/assignments/${id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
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
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Assignment</th>
              <th className="border p-3">Course</th>
              <th className="border p-3">Due Date</th>
              <th className="border p-3">Status</th>
              <th className="border p-3">Marks</th>
              <th className="border p-3 text-center">
                Action
              </th>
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
                    {assignment.title || "-"}
                  </td>

                  <td className="border p-3">
                    {assignment.course_name ||
                      assignment.course_id ||
                      "-"}
                  </td>

                  <td className="border p-3">
                    {assignment.due_date || "-"}
                  </td>

                  <td className="border p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-white text-sm ${
                        assignment.status === "Graded"
                          ? "bg-green-600"
                          : assignment.status === "Submitted"
                          ? "bg-blue-600"
                          : "bg-yellow-500"
                      }`}
                    >
                      {assignment.status || "Pending"}
                    </span>
                  </td>

                  <td className="border p-3">
                    {assignment.marks ?? "-"}
                  </td>

                  <td className="border p-3 text-center">
                    {(assignment.status || "")
                      .toLowerCase() ===
                    "pending" ? (
                      <button
                        onClick={() =>
                          handleSubmit(
                            assignment.id
                          )
                        }
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                      >
                        Submit
                      </button>
                    ) : (
                      <button
                        disabled
                        className="bg-gray-400 text-white px-4 py-2 rounded-lg cursor-not-allowed"
                      >
                        Submitted
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="7"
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

export default StudentAssignments;