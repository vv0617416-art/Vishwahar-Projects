import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function ReviewAssignment() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [assignment, setAssignment] = useState({});
  const [marks, setMarks] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAssignment();
  }, []);

  const fetchAssignment = async () => {
    try {
      const res = await api.get(`/assignment-submissions/${id}`);

      setAssignment(res.data);
      setMarks(res.data.marks || "");
      setFeedback(res.data.feedback || "");
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to load assignment"
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await api.put(
        `/assignment-submissions/${id}/grade`,
        {
          marks: Number(marks),
          feedback,
        }
      );

      toast.success("Assignment graded successfully");
      navigate("/instructor/assignments");
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to grade assignment"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-8">
      <h1 className="text-3xl font-bold mb-8">
        Review Assignment
      </h1>

      <div className="space-y-3 mb-8">
        <p>
          <strong>Student:</strong>{" "}
          {assignment.student_name || "-"}
        </p>

        <p>
          <strong>Course:</strong>{" "}
          {assignment.course_name || "-"}
        </p>

        <p>
          <strong>Assignment:</strong>{" "}
          {assignment.assignment_title || assignment.title || "-"}
        </p>

        {assignment.file_url && (
          <a
            href={assignment.file_url}
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 underline"
          >
            Download Submitted File
          </a>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block mb-2 font-medium">
            Marks
          </label>

          <input
            type="number"
            value={marks}
            onChange={(e) => setMarks(e.target.value)}
            className="w-full border rounded-lg p-3"
            required
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Feedback
          </label>

          <textarea
            rows={5}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="w-full border rounded-lg p-3"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg disabled:opacity-50"
        >
          {loading ? "Saving..." : "Publish Result"}
        </button>
      </form>
    </div>
  );
}

export default ReviewAssignment;