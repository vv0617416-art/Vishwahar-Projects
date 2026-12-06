import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function AddQuestion() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    question: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_answer: "",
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

      await api.post("/questions/", {
        quiz_id: Number(id),
        question: formData.question,
        option_a: formData.option_a,
        option_b: formData.option_b,
        option_c: formData.option_c,
        option_d: formData.option_d,
        correct_answer: formData.correct_answer,
      });

      toast.success("Question added successfully");

      setFormData({
        question: "",
        option_a: "",
        option_b: "",
        option_c: "",
        option_d: "",
        correct_answer: "",
      });
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to add question"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
      <h1 className="text-3xl font-bold mb-6">
        Add Quiz Question
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">

        <textarea
          name="question"
          placeholder="Enter Question"
          value={formData.question}
          onChange={handleChange}
          rows={4}
          className="w-full border rounded-lg p-3"
          required
        />

        <input
          type="text"
          name="option_a"
          placeholder="Option A"
          value={formData.option_a}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
          required
        />

        <input
          type="text"
          name="option_b"
          placeholder="Option B"
          value={formData.option_b}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
          required
        />

        <input
          type="text"
          name="option_c"
          placeholder="Option C"
          value={formData.option_c}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
          required
        />

        <input
          type="text"
          name="option_d"
          placeholder="Option D"
          value={formData.option_d}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
          required
        />

        <select
          name="correct_answer"
          value={formData.correct_answer}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
          required
        >
          <option value="">Select Correct Answer</option>
          <option value="A">Option A</option>
          <option value="B">Option B</option>
          <option value="C">Option C</option>
          <option value="D">Option D</option>
        </select>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg disabled:opacity-50"
          >
            {loading ? "Saving..." : "Add Question"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/instructor/quizzes")}
            className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg"
          >
            Finish
          </button>
        </div>

      </form>
    </div>
  );
}

export default AddQuestion;