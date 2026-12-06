import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function QuizResult() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
  }, []);

  const fetchResult = async () => {
    try {
      const res = await api.get(`/quiz-results/${id}`);
      setResult(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load quiz result");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <h1 className="text-2xl font-bold">Loading...</h1>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex justify-center items-center h-screen">
        <h1 className="text-xl font-bold">Result Not Found</h1>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto mt-10 bg-white shadow-lg rounded-xl p-8">
      <h1 className="text-3xl font-bold text-center text-indigo-600 mb-8">
        Quiz Result
      </h1>

      <div className="space-y-4 text-lg">
        <div className="flex justify-between border-b pb-2">
          <span>Attempt ID</span>
          <strong>{result.attempt_id}</strong>
        </div>

        <div className="flex justify-between border-b pb-2">
          <span>Quiz ID</span>
          <strong>{result.quiz_id}</strong>
        </div>

        <div className="flex justify-between border-b pb-2">
          <span>Student ID</span>
          <strong>{result.student_id}</strong>
        </div>

        <div className="flex justify-between border-b pb-2">
          <span>Score</span>
          <strong>{result.score}</strong>
        </div>

        <div className="flex justify-between border-b pb-2">
          <span>Total Questions</span>
          <strong>{result.total_questions}</strong>
        </div>

        <div className="flex justify-between border-b pb-2">
          <span>Percentage</span>
          <strong>{result.percentage}%</strong>
        </div>
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={() => navigate("/student/quizzes")}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg"
        >
          Back to Quizzes
        </button>
      </div>
    </div>
  );
}

export default QuizResult;