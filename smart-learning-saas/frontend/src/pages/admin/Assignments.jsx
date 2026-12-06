import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function Assignments() {
  const [assignments, setAssignments] = useState([]);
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
        err.response?.data?.detail || "Failed to load assignments"
      );
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Assignments
        </h1>

        <button
          onClick={() => navigate("/admin/create-assignment")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          + Add Assignment
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-3">ID</th>
              <th className="text-left p-3">Title</th>
              <th className="text-left p-3">Course</th>
              <th className="text-left p-3">Due Date</th>
              <th className="text-left p-3">Total Marks</th>
              <th className="text-left p-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {assignments.map((assignment) => (
              <tr
                key={assignment.id}
                className="border-b hover:bg-gray-50"
              >
                <td className="p-3">{assignment.id}</td>

                <td className="p-3 font-medium">
                  {assignment.title}
                </td>

                <td className="p-3">
                  {assignment.course_name || "-"}
                </td>

                <td className="p-3">
                  {assignment.due_date}
                </td>

                <td className="p-3">
                  {assignment.total_marks}
                </td>

                <td className="p-3">
                  <span
                    className={`px-3 py-1 rounded-full text-sm ${
                      assignment.status === "Published"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {assignment.status || "Draft"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {assignments.length === 0 && (
          <p className="text-center py-6 text-gray-500">
            No Assignments Found
          </p>
        )}
      </div>
    </div>
  );
}

export default Assignments;