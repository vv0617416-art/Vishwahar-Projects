import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../services/api";

function RecentStudents() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetchRecentStudents();
  }, []);

  const fetchRecentStudents = async () => {
    try {
      // Swagger-ல் உள்ள ஒரே dashboard endpoint
      const res = await api.get("/dashboard/admin");

      // Backend response-ல் recent_students இருந்தால் பயன்படுத்தும்
      setStudents(res.data.recent_students || []);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load recent students"
      );
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-2xl font-semibold mb-6">
        Recent Students
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="border-b">
            <tr className="text-left">
              <th className="py-3">Name</th>
              <th>Email</th>
              <th>Course</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {students.length > 0 ? (
              students.map((student, index) => (
                <tr
                  key={student.id || index}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="py-3 font-medium">
                    {student.name}
                  </td>

                  <td>{student.email}</td>

                  <td>{student.course || "-"}</td>

                  <td>
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        student.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : student.status === "Pending"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {student.status || "Active"}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="text-center py-6 text-gray-500"
                >
                  No Recent Students Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RecentStudents;