import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { toast } from "react-toastify";

function InstructorQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const res = await api.get("/quizzes/");
      setQuizzes(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load quizzes");
    } finally {
      setLoading(false);
    }
  };

  const deleteQuiz = async (id) => {
    if (!window.confirm("Are you sure you want to delete this quiz?")) {
      return;
    }

    try {
      await api.delete(`/quizzes/${id}`);
      toast.success("Quiz deleted successfully");
      fetchQuizzes();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete quiz");
    }
  };

  return (
    <div className="p-6">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">
          Quiz Management
        </h1>

        <Link
          to="/instructor/quizzes/create"
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
        >
          + Create Quiz
        </Link>
      </div>

      {/* Table */}

      <div className="bg-white rounded-lg shadow overflow-x-auto">

        <table className="min-w-full">

          <thead className="bg-gray-100">

            <tr>
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">Quiz Title</th>
              <th className="p-3 text-center">Lesson ID</th>
              <th className="p-3 text-center">Actions</th>
            </tr>

          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td
                  colSpan="4"
                  className="text-center p-6"
                >
                  Loading...
                </td>
              </tr>

            ) : quizzes.length === 0 ? (

              <tr>
                <td
                  colSpan="4"
                  className="text-center p-6"
                >
                  No Quizzes Found
                </td>
              </tr>

            ) : (

              quizzes.map((quiz) => (

                <tr
                  key={quiz.id}
                  className="border-t"
                >

                  <td className="p-3">
                    {quiz.id}
                  </td>

                  <td className="p-3">
                    {quiz.title}
                  </td>

                  <td className="p-3 text-center">
                    {quiz.lesson_id}
                  </td>

                  <td className="p-3">

                    <div className="flex justify-center gap-2">

                      <Link
                        to={`/instructor/quizzes/${quiz.id}/questions`}
                        className="bg-green-600 text-white px-3 py-1 rounded"
                      >
                        Questions
                      </Link>

                      <Link
                        to={`/instructor/quizzes/edit/${quiz.id}`}
                        className="bg-yellow-500 text-white px-3 py-1 rounded"
                      >
                        Edit
                      </Link>

                      <button
                        onClick={() => deleteQuiz(quiz.id)}
                        className="bg-red-600 text-white px-3 py-1 rounded"
                      >
                        Delete
                      </button>

                    </div>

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

export default InstructorQuizzes;