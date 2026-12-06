import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";

function QuizResults() {
  const [results, setResults] = useState([]);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const res = await api.get("/quiz-results/");
      setResults(res.data);
    } catch (err) {
      console.error(err);

      toast.error(
        err.response?.data?.detail ||
          "Failed to load quiz results"
      );
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md p-6">

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">
          Quiz Results
        </h1>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">

          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Student</th>
              <th className="p-3 text-left">Quiz</th>
              <th className="p-3 text-left">Course</th>
              <th className="p-3 text-center">Score</th>
              <th className="p-3 text-center">Percentage</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-center">Submitted</th>
            </tr>
          </thead>

          <tbody>

            {results.length === 0 ? (

              <tr>
                <td
                  colSpan="7"
                  className="text-center py-6 text-gray-500"
                >
                  No Quiz Results Found
                </td>
              </tr>

            ) : (

              results.map((result) => (

                <tr
                  key={result.id}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="p-3">
                    {result.student_name}
                  </td>

                  <td className="p-3">
                    {result.quiz_title}
                  </td>

                  <td className="p-3">
                    {result.course_title}
                  </td>

                  <td className="p-3 text-center">
                    {result.score}/{result.total_questions}
                  </td>

                  <td className="p-3 text-center">
                    {result.percentage}%
                  </td>

                  <td className="p-3 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-sm ${
                        result.status === "Pass"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {result.status}
                    </span>
                  </td>

                  <td className="p-3 text-center">
                    {new Date(
                      result.submitted_at
                    ).toLocaleDateString()}
                  </td>
                </tr>

              ))

            )}

          </tbody>

        </table>
      </div>

    </div>
  );
}

export default QuizResults;