import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getExams,
  deleteExam,
} from "../../services/examService";

function Exams() {
  const [exams, setExams] = useState([]);

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    try {
      const res = await getExams();
      setExams(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this exam?")) return;

    try {
      await deleteExam(id);
      loadExams();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="p-6">

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold text-red-600">
          EXAMS TEST 123
        </h1>

        <Link
          to="/instructor/exams/create"
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
        >
          Create Exam TEST
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>
              <th className="p-3">ID</th>
              <th className="p-3 text-left">Title</th>
              <th className="p-3">Duration</th>
              <th className="p-3">Marks</th>
              <th className="p-3">Start</th>
              <th className="p-3">End</th>
              <th className="p-3">Actions</th>
            </tr>

          </thead>

          <tbody>

            {exams.length === 0 ? (
              <tr>
                <td
                  colSpan="7"
                  className="text-center p-8 text-gray-500"
                >
                  No Exams Found
                </td>
              </tr>
            ) : (
              exams.map((exam) => (
                <tr
                  key={exam.id}
                  className="border-t hover:bg-gray-50"
                >
                  <td className="p-3 text-center">
                    {exam.id}
                  </td>

                  <td className="p-3">
                    {exam.title}
                  </td>

                  <td className="p-3 text-center">
                    {exam.duration} mins
                  </td>

                  <td className="p-3 text-center">
                    {exam.total_marks}
                  </td>

                  <td className="p-3">
                    {exam.start_time}
                  </td>

                  <td className="p-3">
                    {exam.end_time}
                  </td>

                  <td className="p-3">
                    <div className="flex justify-center gap-2">

                      <Link
                        to={`/instructor/exam-questions/create?exam_id=${exam.id}`}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
                      >
                        Questions
                      </Link>

                      <Link
                        to={`/instructor/exams/edit/${exam.id}`}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                      >
                        Edit
                      </Link>

                      <button
                        onClick={() => handleDelete(exam.id)}
                        className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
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

export default Exams;