import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function MyCourses() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await api.get("/courses/");
      setCourses(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load courses"
      );
    } finally {
      setLoading(false);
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
          My Courses
        </h1>

        <button
          onClick={() => navigate("/instructor/create-course")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          + Create Course
        </button>
      </div>

      <div className="overflow-x-auto">

        <table className="min-w-full border">

          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Course Name</th>
              <th className="border p-3">Category</th>
              <th className="border p-3">Price</th>
              <th className="border p-3">Students</th>
              <th className="border p-3">Status</th>
            </tr>
          </thead>

          <tbody>

            {courses.length > 0 ? (
              courses.map((course) => (
                <tr
                  key={course.id}
                  className="hover:bg-gray-50"
                >
                  <td className="border p-3">
                    {course.id}
                  </td>

                  <td className="border p-3 font-medium">
                    {course.title || course.name}
                  </td>

                  <td className="border p-3">
                    {course.category || "-"}
                  </td>

                  <td className="border p-3">
                    {course.price !== undefined
                      ? `₹ ${course.price}`
                      : "-"}
                  </td>

                  <td className="border p-3">
                    {course.students_count ??
                      course.total_students ??
                      0}
                  </td>

                  <td className="border p-3">
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        course.status === "Published"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {course.status || "Draft"}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="6"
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

export default MyCourses;