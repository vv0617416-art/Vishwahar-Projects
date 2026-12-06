import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getExamQuestions,
  deleteExamQuestion,
} from "../../services/examService";

function ExamQuestions() {
  const [questions, setQuestions] = useState([]);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      const res = await getExamQuestions();
      setQuestions(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this question?")) return;

    try {
      await deleteExamQuestion(id);
      loadQuestions();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="p-6">

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Exam Questions
        </h1>

        <Link
          to="/instructor/exam-questions/create"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Add Question
        </Link>
      </div>

      <div className="overflow-x-auto bg-white shadow rounded">

        <table className="w-full">

          <thead className="bg-gray-100">

            <tr>
              <th className="p-3">Question</th>
              <th className="p-3">Marks</th>
              <th className="p-3">Correct</th>
              <th className="p-3">Actions</th>
            </tr>

          </thead>

          <tbody>

            {questions.map((question) => (

              <tr
                key={question.id}
                className="border-t"
              >

                <td className="p-3">
                  {question.question}
                </td>

                <td className="p-3">
                  {question.marks}
                </td>

                <td className="p-3">
                  {question.correct_answer}
                </td>

                <td className="p-3 flex gap-2 justify-center">

                  <Link
                    to={`/instructor/exam-questions/edit/${question.id}`}
                    className="bg-yellow-500 text-white px-3 py-1 rounded"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() => handleDelete(question.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default ExamQuestions;