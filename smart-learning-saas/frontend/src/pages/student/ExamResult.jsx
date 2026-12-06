import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getExamResult } from "../../services/examService";

function ExamResult() {
  const { attemptId } = useParams();

  const [result, setResult] = useState(null);

  useEffect(() => {
    loadResult();
  }, []);

  const loadResult = async () => {
    try {
      const res = await getExamResult(attemptId);
      setResult(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  if (!result) {
    return (
      <div className="p-6 text-center text-lg">
        Loading Result...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">

      <div className="bg-white rounded-lg shadow-lg p-8">

        <h1 className="text-3xl font-bold text-center mb-8">
          Exam Result
        </h1>

        <div className="grid grid-cols-2 gap-6">

          <div className="bg-blue-50 p-5 rounded-lg">
            <h2 className="font-semibold">Score</h2>
            <p className="text-3xl text-blue-700 mt-2">
              {result.score}
            </p>
          </div>

          <div className="bg-green-50 p-5 rounded-lg">
            <h2 className="font-semibold">Total Marks</h2>
            <p className="text-3xl text-green-700 mt-2">
              {result.total_marks}
            </p>
          </div>

          <div className="bg-yellow-50 p-5 rounded-lg">
            <h2 className="font-semibold">Percentage</h2>
            <p className="text-3xl text-yellow-700 mt-2">
              {result.percentage}%
            </p>
          </div>

          <div
            className={`p-5 rounded-lg ${
              result.percentage >= 40
                ? "bg-green-100"
                : "bg-red-100"
            }`}
          >
            <h2 className="font-semibold">Status</h2>

            <p
              className={`text-3xl mt-2 ${
                result.percentage >= 40
                  ? "text-green-700"
                  : "text-red-700"
              }`}
            >
              {result.percentage >= 40 ? "PASS" : "FAIL"}
            </p>
          </div>

        </div>

        <div className="mt-8 text-center">

          <Link
            to="/student/exams"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg"
          >
            Back to Exams
          </Link>

        </div>

      </div>

    </div>
  );
}

export default ExamResult;