import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getExamQuestion,
  updateExamQuestion,
} from "../../services/examService";

function EditExamQuestion() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    exam_id: "",
    question: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_answer: "A",
    marks: "",
  });

  useEffect(() => {
    loadQuestion();
  }, []);

  const loadQuestion = async () => {
    try {
      const res = await getExamQuestion(id);

      setFormData({
        exam_id: res.data.exam_id,
        question: res.data.question,
        option_a: res.data.option_a,
        option_b: res.data.option_b,
        option_c: res.data.option_c,
        option_d: res.data.option_d,
        correct_answer: res.data.correct_answer,
        marks: res.data.marks,
      });
    } catch (err) {
      console.log(err);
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
      await updateExamQuestion(id, formData);

      alert("Question Updated Successfully");

      navigate("/instructor/exam-questions");
    } catch (err) {
      console.log(err);
      alert("Failed to update question");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">

      <h1 className="text-3xl font-bold mb-6">
        Edit Exam Question
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-lg shadow p-6 space-y-4"
      >

        <div>
          <label>Exam ID</label>
          <input
            type="number"
            name="exam_id"
            value={formData.exam_id}
            onChange={handleChange}
            className="w-full border rounded p-2"
          />
        </div>

        <div>
          <label>Question</label>
          <textarea
            name="question"
            value={formData.question}
            onChange={handleChange}
            className="w-full border rounded p-2"
            rows="3"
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
          />
        </div>

        <button
          type="submit"
          className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
        >
          Update Question
        </button>

      </form>

    </div>
  );
}

export default EditExamQuestion;