import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

function Enrollments() {
  const [enrollments, setEnrollments] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      const res = await api.get("/enrollments/");
      setEnrollments(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to load enrollments"
      );
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">
          Enrollments
        </h1>

        <button
          onClick={() => navigate("/admin/create-enrollment")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          + New Enrollment
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-3">ID</th>
              <th className="text-left p-3">Student</th>
              <th className="text-left p-3">Course</th>
              <th className="text-left p-3">Enrollment Date</th>
              <th className="text-left p-3">Progress</th>
              <th className="text-left p-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {enrollments.map((item) => (
              <tr
                key={item.id}
                className="border-b hover:bg-gray-50"
              >
                <td className="p-3">{item.id}</td>
                <td className="p-3">
                  {item.student_name || "-"}
                </td>
                <td className="p-3">
                  {item.course_name || "-"}
                </td>
                <td className="p-3">
                  {item.enrollment_date}
                </td>
                <td className="p-3">
                  {item.progress ?? 0}%
                </td>
                <td className="p-3">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      item.status === "Completed"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {item.status || "In Progress"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {enrollments.length === 0 && (
          <p className="text-center py-6 text-gray-500">
            No Enrollments Found
          </p>
        )}
      </div>
    </div>
  );
}

export default Enrollments;