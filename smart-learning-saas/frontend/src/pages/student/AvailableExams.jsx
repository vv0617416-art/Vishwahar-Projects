import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getExams } from "../../services/examService";

function AvailableExams() {
  const [exams, setExams] = useState([]);

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    try {
      const res = await getExams();
      setExams(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="p-6">

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Available Exams
        </h1>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

        {exams.map((exam) => (
          <div
            key={exam.id}
            className="bg-white shadow rounded-lg p-5"
          >
            <h2 className="text-xl font-semibold mb-2">
              {exam.title}
            </h2>

            <p className="text-gray-600 mb-3">
              {exam.description}
            </p>

            <p>
              <strong>Duration:</strong> {exam.duration} Minutes
            </p>

            <p>
              <strong>Total Marks:</strong> {exam.total_marks}
            </p>

            <p>
              <strong>Start:</strong> {exam.start_time}
            </p>

            <p className="mb-4">
              <strong>End:</strong> {exam.end_time}
            </p>

            <Link
              to={`/student/exams/${exam.id}`}
              className="bg-blue-600 text-white px-4 py-2 rounded inline-block"
            >
              Start Exam
            </Link>
          </div>
        ))}

      </div>
    </div>
  );
}

export default AvailableExams;