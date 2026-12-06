import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function CreateLesson() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    course_id: "",
    title: "",
    content: "",
    video_url: "",
    duration: "",
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await api.get("/courses/");
      setCourses(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to load courses"
      );
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await api.post("/lessons/", {
        course_id: Number(formData.course_id),
        title: formData.title,
        content: formData.content,
        video_url: formData.video_url,
        duration: Number(formData.duration),
      });

      toast.success("Lesson Created Successfully");
      navigate("/lessons");
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to create lesson"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white shadow rounded-xl p-8">

      <h1 className="text-3xl font-bold mb-8">
        Create Lesson
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">

        <div>
          <label className="font-medium">
            Course
          </label>

          <select
            name="course_id"
            value={formData.course_id}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3 mt-1"
          >
            <option value="">Select Course</option>

            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-medium">
            Lesson Title
          </label>

          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <div>
          <label className="font-medium">
            Content
          </label>

          <textarea
            rows={5}
            name="content"
            value={formData.content}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <div>
          <label className="font-medium">
            Video URL
          </label>

          <input
            type="text"
            name="video_url"
            value={formData.video_url}
            onChange={handleChange}
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <div>
          <label className="font-medium">
            Duration (Minutes)
          </label>

          <input
            type="number"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg"
        >
          {loading ? "Creating..." : "Create Lesson"}
        </button>

      </form>
    </div>
  );
}

export default CreateLesson;