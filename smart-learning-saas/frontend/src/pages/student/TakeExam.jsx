import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getExamQuestions,
  createExamSubmission,
  createExamAttempt,
} from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function TakeExam() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [attemptId, setAttemptId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadExam = async () => {
      try {
        const questionRes = await getExamQuestions();

        const examQuestions = questionRes.data.filter(
          (q) => q.exam_id === Number(id)
        );

        setQuestions(examQuestions);

        const attemptRes = await createExamAttempt({
          exam_id: Number(id),
          student_id: user.id,
        });

        console.log("Attempt Response:", attemptRes.data);

        setAttemptId(attemptRes.data.id);
      } catch (err) {
        console.error(err);
        alert("Failed to load exam.");
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadExam();
    }
  }, [id, user]);

  const handleAnswerChange = (questionId, answer) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  const handleSubmit = async () => {
    try {
      if (!attemptId) {
        alert("Exam attempt not created.");
        return;
      }

      for (const question of questions) {
        const payload = {
          attempt_id: attemptId,
          question_id: question.id,
          selected_answer: answers[question.id] || "",
        };

        console.log("Submitting:", payload);

        await createExamSubmission(payload);
      }

      alert("Exam submitted successfully!");

      console.log("Navigate URL:", `/student/exam-result/${attemptId}`);

      navigate(`/student/exam-result/${attemptId}`);
    } catch (err) {
      console.error(err);
      console.log("Response:", err.response?.data);
      alert("Failed to submit exam.");
    }
  };

  if (loading) {
    return <h2 className="p-6">Loading...</h2>;
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Take Exam</h1>

      {questions.length === 0 ? (
        <p>No questions available.</p>
      ) : (
        <>
          {questions.map((question, index) => (
            <div
              key={question.id}
              className="border rounded-lg p-4 mb-5 shadow"
            >
              <h3 className="font-bold mb-3">
                {index + 1}. {question.question}
              </h3>

              {["A", "B", "C", "D"].map((option) => (
                <label key={option} className="block mb-2">
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={option}
                    checked={answers[question.id] === option}
                    onChange={() =>
                      handleAnswerChange(question.id, option)
                    }
                    className="mr-2"
                  />
                  {option}. {question[`option_${option.toLowerCase()}`]}
                </label>
              ))}
            </div>
          ))}

          <button
            onClick={handleSubmit}
            className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
          >
            Submit Exam
          </button>
        </>
      )}
    </div>
  );
}

export default TakeExam;