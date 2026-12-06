import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function AssignmentResult() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResult();
  }, []);

  const fetchResult = async () => {
    try {
      const res = await api.get(`/assignment-results/${id}`);
      setResult(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to load assignment result"
      );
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

  if (!result) {
    return (
      <div className="text-center py-10">
        Assignment result not found.
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white shadow-lg rounded-xl p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">
          Assignment Result
        </h1>

        <button
          onClick={() => navigate("/student/assignments")}
          className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
        >
          Back
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6">

        <div>
          <p className="text-gray-500">Assignment</p>
          <h2 className="font-semibold text-lg">
            {result.assignment_title || "-"}
          </h2>
        </div>

        <div>
          <p className="text-gray-500">Course</p>
          <h2 className="font-semibold">
            {result.course_name || result.course || "-"}
          </h2>
        </div>

        <div>
          <p className="text-gray-500">Submitted On</p>
          <h2 className="font-semibold">
            {result.submitted_at || "-"}
          </h2>
        </div>

        <div>
          <p className="text-gray-500">Status</p>

          <span
            className={`px-3 py-1 rounded-full text-sm ${
              (result.status || "").toLowerCase() === "graded"
                ? "bg-green-100 text-green-700"
                : (result.status || "").toLowerCase() === "submitted"
                ? "bg-yellow-100 text-yellow-700"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            {result.status || "-"}
          </span>
        </div>

        <div>
          <p className="text-gray-500">Marks</p>

          <h2 className="text-3xl font-bold text-blue-600">
            {result.marks ?? "-"}
          </h2>
        </div>

        <div>
          <p className="text-gray-500">Total Marks</p>

          <h2 className="text-3xl font-bold">
            {result.total_marks ?? "-"}
          </h2>
        </div>

      </div>

      <div className="mt-8">
        <h3 className="font-semibold mb-2">
          Instructor Feedback
        </h3>

        <div className="border rounded-lg p-4 bg-gray-50">
          {result.feedback || "No feedback available."}
        </div>
      </div>

      {result.file_url && (
        <div className="mt-8">
          <a
            href={result.file_url}
            target="_blank"
            rel="noreferrer"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg"
          >
            Download My Submission
          </a>
        </div>
      )}
    </div>
  );
}

export default AssignmentResult;