import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function InstructorLessons() {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    fetchLessons();
  }, []);

  const fetchLessons = async () => {
    try {
      const res = await api.get("/lessons/");
      setLessons(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to load lessons"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <h2 className="text-2xl font-bold">Loading...</h2>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Lessons</h1>

        <button
          onClick={() => navigate("/instructor/lessons/create")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          + Add Lesson
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Lesson</th>
              <th className="border p-3">Course</th>
              <th className="border p-3">Duration</th>
              <th className="border p-3">Video</th>
            </tr>
          </thead>

          <tbody>
            {lessons.length > 0 ? (
              lessons.map((lesson) => (
                <tr key={lesson.id} className="hover:bg-gray-50">
                  <td className="border p-3">{lesson.id}</td>

                  <td className="border p-3">{lesson.title}</td>

                  <td className="border p-3">
                    {lesson.course_name || lesson.course_id}
                  </td>

                  <td className="border p-3">
                    {lesson.duration
                      ? `${lesson.duration} mins`
                      : "-"}
                  </td>

                  <td className="border p-3">
                    {lesson.video_url ? (
                      <a
                        href={lesson.video_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        Watch
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="text-center py-6 text-gray-500"
                >
                  No Lessons Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default InstructorLessons;