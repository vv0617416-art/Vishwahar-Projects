import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function EditQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    lesson_id: "",
    title: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchQuiz();
  }, []);

  const fetchQuiz = async () => {
    try {
      const res = await api.get(`/quizzes/${id}`);
      setFormData({
        lesson_id: res.data.lesson_id || "",
        title: res.data.title || "",
      });
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to load quiz");
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await api.put(`/quizzes/${id}`, {
        lesson_id: Number(formData.lesson_id),
        title: formData.title,
      });

      toast.success("Quiz updated successfully");
      navigate("/instructor/quizzes");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white shadow rounded-xl p-8">
      <h1 className="text-3xl font-bold mb-6">Edit Quiz</h1>

      <form onSubmit={handleUpdate} className="space-y-5">

        <div>
          <label className="block mb-2 font-medium">Quiz Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
            required
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">Lesson ID</label>
          <input
            type="number"
            name="lesson_id"
            value={formData.lesson_id}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
            required
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg disabled:opacity-50"
          >
            {loading ? "Updating..." : "Update Quiz"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/instructor/quizzes")}
            className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg"
          >
            Cancel
          </button>
        </div>

      </form>
    </div>
  );
}

export default EditQuiz;