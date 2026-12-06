import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";

function StudentCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await api.get("/enrollments/my-courses");

      console.log("My Courses Response:", res.data);

      setCourses(res.data || []);
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to load courses"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <h2 className="text-2xl font-bold">Loading...</h2>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Courses</h1>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Course</th>
              <th className="border p-3">Instructor</th>
              <th className="border p-3">Progress</th>
              <th className="border p-3">Status</th>
            </tr>
          </thead>

          <tbody>
            {courses.length > 0 ? (
              courses.map((course, index) => (
                <tr
                  key={course.id || index}
                  className="hover:bg-gray-50"
                >
                  <td className="border p-3">
                    {course.id || course.course_id}
                  </td>

                  <td className="border p-3">
                    {course.title ||
                      course.course_title ||
                      course.course_name ||
                      course.name ||
                      "-"}
                  </td>

                  <td className="border p-3">
                    {course.instructor ||
                      course.instructor_name ||
                      course.teacher ||
                      course.teacher_name ||
                      "-"}
                  </td>

                  <td className="border p-3">
                    <div className="w-40 bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-blue-600 h-3 rounded-full"
                        style={{
                          width: `${course.progress ?? 0}%`,
                        }}
                      />
                    </div>

                    <span className="text-sm">
                      {course.progress ?? 0}%
                    </span>
                  </td>

                  <td className="border p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        (course.status || "Enrolled").toLowerCase() ===
                        "completed"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {course.status || "Enrolled"}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="text-center py-6 text-gray-500"
                >
                  No Courses Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default StudentCourses;