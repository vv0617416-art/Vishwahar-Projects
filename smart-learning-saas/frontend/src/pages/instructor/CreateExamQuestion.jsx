import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { createExamQuestion } from "../../services/examService";

function CreateExamQuestion() {
  const navigate = useNavigate();
  const location = useLocation();

  // Get exam_id from URL
  const examId = new URLSearchParams(location.search).get("exam_id");

  const [formData, setFormData] = useState({
    exam_id: examId || "",
    question: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_answer: "A",
    marks: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await createExamQuestion({
        ...formData,
        exam_id: Number(formData.exam_id),
        marks: Number(formData.marks),
      });

      alert("Question Added Successfully");

      navigate("/instructor/exam-questions");
    } catch (err) {
      console.log(err);
      alert("Failed to add question");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        Add Exam Question
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow rounded-lg p-6 space-y-4"
      >
        <div>
          <label className="block mb-1 font-medium">
            Exam ID
          </label>

          <input
            type="number"
            name="exam_id"
            value={formData.exam_id}
            readOnly
            className="w-full border rounded p-2 bg-gray-100"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Question
          </label>

          <textarea
            name="question"
            value={formData.question}
            onChange={handleChange}
            className="w-full border rounded p-2"
            rows="3"
            required
          />
        </div>

        <div>
          <label>Option A</label>
          <input
            type="text"
            name="option_a"
            value={formData.option_a}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label>Option B</label>
          <input
            type="text"
            name="option_b"
            value={formData.option_b}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label>Option C</label>
          <input
            type="text"
            name="option_c"
            value={formData.option_c}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label>Option D</label>
          <input
            type="text"
            name="option_d"
            value={formData.option_d}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label>Correct Answer</label>

          <select
            name="correct_answer"
            value={formData.correct_answer}
            onChange={handleChange}
            className="w-full border rounded p-2"
          >
            <option value="A">Option A</option>
            <option value="B">Option B</option>
            <option value="C">Option C</option>
            <option value="D">Option D</option>
          </select>
        </div>

        <div>
          <label>Marks</label>

          <input
            type="number"
            name="marks"
            value={formData.marks}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
        >
          Save Question
        </button>
      </form>
    </div>
  );
}

export default CreateExamQuestion;