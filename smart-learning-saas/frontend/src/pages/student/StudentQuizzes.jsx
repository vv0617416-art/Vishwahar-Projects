import { useEffect, useState } from "react";
import { Search, PlayCircle, Clock, BookOpen } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function StudentQuizzes() {
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState([]);
  const [filteredQuizzes, setFilteredQuizzes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizzes();
  }, []);

  useEffect(() => {
    const filtered = quizzes.filter((quiz) =>
      (quiz.title || "")
        .toLowerCase()
        .includes(search.toLowerCase())
    );

    setFilteredQuizzes(filtered);
  }, [search, quizzes]);

  const fetchQuizzes = async () => {
    try {
      const res = await api.get("/quizzes/");

      const data = Array.isArray(res.data) ? res.data : [];

      setQuizzes(data);
      setFilteredQuizzes(data);
    } catch (err) {
      console.error(err);

      toast.error("Failed to load quizzes");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <h2 className="text-2xl font-bold">Loading...</h2>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            My Quizzes
          </h1>

          <p className="text-slate-500 mt-1">
            Attend quizzes and improve your learning.
          </p>
        </div>

        <div className="relative w-72">
          <Search
            size={18}
            className="absolute left-3 top-3 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search Quiz..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-xl pl-10 pr-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
      </div>

      {filteredQuizzes.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-10 text-center text-gray-500">
          No Quizzes Available
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="bg-white rounded-2xl shadow hover:shadow-xl transition p-6 border"
            >
              <div className="flex justify-between items-center mb-5">
                <BookOpen
                  className="text-indigo-600"
                  size={30}
                />

                <span className="bg-indigo-100 text-indigo-700 text-xs px-3 py-1 rounded-full">
                  Quiz
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-800">
                {quiz.title}
              </h2>

              <p className="text-sm text-gray-500 mt-2">
                {quiz.description || "No Description"}
              </p>

              <div className="mt-5 space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Clock size={16} />
                  Duration :
                  <strong>{quiz.duration || "N/A"} mins</strong>
                </div>

                <div>
                  Total Marks :
                  <strong> {quiz.total_marks || "N/A"}</strong>
                </div>

                <div>
                  Course :
                  <strong> {quiz.course_id || "N/A"}</strong>
                </div>
              </div>

              <button
                onClick={() =>
                  navigate(`/student/quizzes/${quiz.id}`)
                }
                className="mt-6 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl flex items-center justify-center gap-2"
              >
                <PlayCircle size={18} />
                Start Quiz
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default StudentQuizzes;