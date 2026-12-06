import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";

function InstructorStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await api.get("/enrollments/");
      setStudents(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load students"
      );
    } finally {
      setLoading(false);
    }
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
          Enrolled Students
        </h1>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300">

          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Student</th>
              <th className="border p-3">Email</th>
              <th className="border p-3">Course</th>
              <th className="border p-3">Enrollment Date</th>
              <th className="border p-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {students.length > 0 ? (
              students.map((student) => (
                <tr
                  key={student.id}
                  className="hover:bg-gray-50"
                >
                  <td className="border p-3">
                    {student.id}
                  </td>

                  <td className="border p-3">
                    {student.student_name}
                  </td>

                  <td className="border p-3">
                    {student.student_email}
                  </td>

                  <td className="border p-3">
                    {student.course_name}
                  </td>

                  <td className="border p-3">
                    {student.enrollment_date
                      ? new Date(
                          student.enrollment_date
                        ).toLocaleString()
                      : "-"}
                  </td>

                  <td className="border p-3">
                    <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
                      {student.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={6}
                  className="text-center py-6 text-gray-500"
                >
                  No Students Found
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>
    </div>
  );
}

export default InstructorStudents;