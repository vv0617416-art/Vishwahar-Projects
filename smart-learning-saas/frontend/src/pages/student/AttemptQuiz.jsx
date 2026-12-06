import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function AttemptQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuiz();
  }, []);

  const loadQuiz = async () => {
    try {
      const quizRes = await api.get(`/quizzes/${id}`);
      const questionRes = await api.get("/questions/");

      setQuiz(quizRes.data);

      const filtered = questionRes.data.filter(
        (q) => q.quiz_id === Number(id)
      );

      setQuestions(filtered);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load quiz");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, option) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const submitQuiz = async () => {
    try {
      const meRes = await api.get("/auth/me");

      const studentId = meRes.data.id;

      const attemptRes = await api.post("/quiz-attempts/", {
        quiz_id: Number(id),
        student_id: studentId,
      });

      const attemptId = attemptRes.data.id;

      for (const question of questions) {
        await api.post("/quiz-submissions/", {
          attempt_id: attemptId,
          question_id: question.id,
          selected_answer: answers[question.id] || "",
        });
      }

      toast.success("Quiz Submitted Successfully");

      navigate(`/student/quizzes/${attemptId}/result`);
    } catch (err) {
      console.error(err.response?.data);
      toast.error("Submission Failed");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <h1 className="text-2xl font-bold">Loading...</h1>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex justify-center items-center h-screen">
        <h1 className="text-xl font-semibold">
          No Questions Available
        </h1>
      </div>
    );
  }

  const q = questions[current];

  const options = [
    { key: "A", value: q.option_a },
    { key: "B", value: q.option_b },
    { key: "C", value: q.option_c },
    { key: "D", value: q.option_d },
  ];
    return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">

      <h1 className="text-3xl font-bold text-slate-800">
        {quiz?.title}
      </h1>

      <p className="text-gray-500 mt-2 mb-6">
        Question {current + 1} of {questions.length}
      </p>

      <div className="bg-slate-50 rounded-lg p-6">

        <h2 className="text-xl font-semibold mb-6">
          {q.question}
        </h2>

        <div className="space-y-4">

          {options.map((option) => (
            <label
              key={option.key}
              className={`flex items-center gap-3 border rounded-lg p-4 cursor-pointer transition ${
                answers[q.id] === option.key
                  ? "border-indigo-600 bg-indigo-50"
                  : "hover:bg-gray-50"
              }`}
            >
              <input
                type="radio"
                name={`question-${q.id}`}
                checked={answers[q.id] === option.key}
                onChange={() => handleAnswer(q.id, option.key)}
              />

              <span>{option.value}</span>
            </label>
          ))}

        </div>

      </div>

      <div className="flex justify-between mt-8">

        <button
          disabled={current === 0}
          onClick={() => setCurrent((prev) => prev - 1)}
          className="bg-gray-500 hover:bg-gray-600 disabled:opacity-50 text-white px-6 py-2 rounded-lg"
        >
          Previous
        </button>

        {current === questions.length - 1 ? (
          <button
            onClick={submitQuiz}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg"
          >
            Submit Quiz
          </button>
        ) : (
          <button
            onClick={() => setCurrent((prev) => prev + 1)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg"
          >
            Next
          </button>
        )}

      </div>

    </div>
  );
}

export default AttemptQuiz;