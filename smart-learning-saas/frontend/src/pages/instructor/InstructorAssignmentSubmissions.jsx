import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";

function InstructorAssignmentSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [grades, setGrades] = useState({});

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const res = await api.get("/assignment-submissions/");
      setSubmissions(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load assignment submissions"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGradeChange = (submissionId, value) => {
    setGrades({
      ...grades,
      [submissionId]: value,
    });
  };

  const handleGrade = async (submissionId) => {
    const gradeValue = grades[submissionId];

    if (!gradeValue) {
      toast.error("Please enter grade");
      return;
    }

    try {
      await api.put(
        `/assignment-submissions/${submissionId}/grade`,
        {
          grade: Number(gradeValue),
        }
      );

      toast.success("Grade updated successfully");

      setGrades({
        ...grades,
        [submissionId]: "",
      });

      fetchSubmissions();
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to update grade"
      );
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
        Assignment Submissions
      </h1>

      <div className="overflow-x-auto">
        <table className="min-w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3">Student</th>
              <th className="border p-3">Assignment</th>
              <th className="border p-3">Submitted Date</th>
              <th className="border p-3">Status</th>
              <th className="border p-3">Grade</th>
              <th className="border p-3">Action</th>
            </tr>
          </thead>

          <tbody>
            {submissions.length > 0 ? (
              submissions.map((submission) => (
                <tr key={submission.id}>
                  <td className="border p-3">
                    {submission.student_name || "-"}
                  </td>

                  <td className="border p-3">
                    {submission.assignment_title || "-"}
                  </td>

                  <td className="border p-3">
                    {submission.submitted_at || "-"}
                  </td>

                  <td className="border p-3">
                    {submission.status || "Submitted"}
                  </td>

                  <td className="border p-3">
                    {submission.grade ?? "-"}
                  </td>

                  <td className="border p-3">
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Marks"
                        value={grades[submission.id] || ""}
                        onChange={(e) =>
                          handleGradeChange(submission.id, e.target.value)
                        }
                        className="border rounded px-2 py-1 w-20"
                      />

                      <button
                        onClick={() => handleGrade(submission.id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
                      >
                        Save
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="6"
                  className="text-center py-6 text-gray-500"
                >
                  No Assignment Submissions Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default InstructorAssignmentSubmissions;