import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function CreateQuiz() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    lesson_id: "",
    title: "",
  });

  const [loading, setLoading] = useState(false);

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

      await api.post("/quizzes", formData);

      toast.success("Quiz created successfully");
      navigate("/instructor/quizzes");
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to create quiz"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-8">
      <h1 className="text-3xl font-bold mb-6">
        Create Quiz
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">

        <div>
          <label className="block mb-2 font-medium">
            Quiz Title
          </label>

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
          <label className="block mb-2 font-medium">
            Lesson ID
          </label>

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
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
          >
            {loading ? "Creating..." : "Create Quiz"}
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

export default CreateQuiz;