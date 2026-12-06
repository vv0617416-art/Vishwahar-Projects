import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function GradeAssignment() {
  const { submissionId } = useParams();
  const navigate = useNavigate();

  const [submission, setSubmission] = useState(null);
  const [marks, setMarks] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSubmission();
  }, []);

  const fetchSubmission = async () => {
    try {
      const res = await api.get(
        `/assignment-submissions/${submissionId}`
      );

      setSubmission(res.data);
      setMarks(res.data.marks || "");
      setFeedback(res.data.feedback || "");
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load submission"
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await api.put(
        `/assignment-submissions/${submissionId}/grade`,
        {
          marks: Number(marks),
          feedback,
        }
      );

      toast.success("Assignment graded successfully");

      navigate("/instructor/assignments");
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to save grade"
      );
    } finally {
      setLoading(false);
    }
  };

  if (!submission) {
    return (
      <div className="text-center py-10">
        Loading...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg p-8">
      <h1 className="text-3xl font-bold mb-8">
        Grade Assignment
      </h1>

      <div className="space-y-4 mb-8">

        <div>
          <span className="font-semibold">
            Student:
          </span>{" "}
          {submission.student_name || "-"}
        </div>

        <div>
          <span className="font-semibold">
            Email:
          </span>{" "}
          {submission.email || "-"}
        </div>

        <div>
          <span className="font-semibold">
            Submitted On:
          </span>{" "}
          {submission.submitted_at || "-"}
        </div>

        {submission.file_url && (
          <a
            href={submission.file_url}
            target="_blank"
            rel="noreferrer"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
          >
            Download Submission
          </a>
        )}

      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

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
            placeholder="Enter feedback..."
          />
        </div>

        <div className="flex justify-end gap-4">

          <button
            type="button"
            onClick={() => navigate("/instructor/assignments")}
            className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Grade"}
          </button>

        </div>

      </form>
    </div>
  );
}

export default GradeAssignment;