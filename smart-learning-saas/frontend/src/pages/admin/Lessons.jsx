import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function Lessons() {
  const navigate = useNavigate();

  const [lessons, setLessons] = useState([]);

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
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Lessons
        </h1>

        <button
          onClick={() => navigate("/admin/create-lesson")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          + Add Lesson
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left p-3">ID</th>
              <th className="text-left p-3">Lesson Title</th>
              <th className="text-left p-3">Course</th>
              <th className="text-left p-3">Duration</th>
              <th className="text-left p-3">Video URL</th>
            </tr>
          </thead>

          <tbody>
            {lessons.map((lesson) => (
              <tr
                key={lesson.id}
                className="border-b hover:bg-gray-50"
              >
                <td className="p-3">{lesson.id}</td>

                <td className="p-3 font-medium">
                  {lesson.title}
                </td>

                <td className="p-3">
                  {lesson.course_name || "-"}
                </td>

                <td className="p-3">
                  {lesson.duration} mins
                </td>

                <td className="p-3 text-blue-600">
                  {lesson.video_url ? (
                    <a
                      href={lesson.video_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Video
                    </a>
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {lessons.length === 0 && (
          <p className="text-center text-gray-500 py-6">
            No Lessons Found
          </p>
        )}
      </div>
    </div>
  );
}

export default Lessons;