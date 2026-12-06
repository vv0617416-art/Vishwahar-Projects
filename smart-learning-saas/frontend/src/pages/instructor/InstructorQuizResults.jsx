import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";

function InstructorQuizResults() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const res = await api.get("/quiz-results/");
      setResults(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load quiz results"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <h2 className="text-2xl font-bold">Loading...</h2>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h1 className="text-3xl font-bold mb-6">
        Quiz Results
      </h1>

      <div className="overflow-x-auto">
        <table className="min-w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3">Student</th>
              <th className="border p-3">Quiz</th>
              <th className="border p-3">Score</th>
              <th className="border p-3">Percentage</th>
              <th className="border p-3">Status</th>
              <th className="border p-3">Submitted At</th>
            </tr>
          </thead>

          <tbody>
            {results.length > 0 ? (
              results.map((result) => (
                <tr key={result.id}>
                  <td className="border p-3">
                    {result.student_name}
                  </td>

                  <td className="border p-3">
                    {result.quiz_title}
                  </td>

                  <td className="border p-3">
                    {result.score}
                  </td>

                  <td className="border p-3">
                    {result.percentage}%
                  </td>

                  <td className="border p-3">
                    {result.status}
                  </td>

                  <td className="border p-3">
                    {result.submitted_at}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="6"
                  className="text-center py-6 text-gray-500"
                >
                  No Quiz Results Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default InstructorQuizResults;