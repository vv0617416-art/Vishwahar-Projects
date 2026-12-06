import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function Courses() {
  const [courses, setCourses] = useState([]);
  const navigate = useNavigate();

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
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Courses
        </h1>

        <button
          onClick={() => navigate("/admin/create-course")}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          + Add Course
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3 text-left">ID</th>
              <th className="border p-3 text-left">Title</th>
              <th className="border p-3 text-left">Instructor</th>
              <th className="border p-3 text-left">Duration</th>
              <th className="border p-3 text-left">Price</th>
              <th className="border p-3 text-left">Status</th>
            </tr>
          </thead>

          <tbody>
            {courses.length > 0 ? (
              courses.map((course) => (
                <tr
                  key={course.id}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="p-3">
                    {course.id}
                  </td>

                  <td className="p-3 font-medium">
                    {course.title}
                  </td>

                  <td className="p-3">
                    {course.instructor || "-"}
                  </td>

                  <td className="p-3">
                    {course.duration || "-"}
                  </td>

                  <td className="p-3">
                    ₹ {course.price}
                  </td>

                  <td className="p-3">
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                      {course.status || "Active"}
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

export default Courses;