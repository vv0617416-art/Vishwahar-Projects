import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function SubmissionHistory() {
  const navigate = useNavigate();

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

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
          "Failed to load submissions"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (fileUrl) => {
    if (fileUrl) {
      window.open(fileUrl, "_blank");
    } else {
      toast.error("No file available");
    }
  };

  const handleGrade = (submissionId) => {
    navigate(`/instructor/grade-assignment/${submissionId}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <h2 className="text-2xl font-bold">Loading...</h2>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Submission History
        </h1>

        <button
          onClick={() => navigate("/instructor/assignments")}
          className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
        >
          Back
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Student</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Submitted On</th>
              <th className="p-3 text-left">Marks</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {submissions.length > 0 ? (
              submissions.map((submission) => (
                <tr
                  key={submission.id}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="p-3">
                    {submission.student_name || "-"}
                  </td>

                  <td className="p-3">
                    {submission.email || "-"}
                  </td>

                  <td className="p-3">
                    {submission.submitted_at || "-"}
                  </td>

                  <td className="p-3">
                    {submission.marks ?? "-"}
                  </td>

                  <td className="p-3">
                    {submission.status || "-"}
                  </td>

                  <td className="p-3 text-center space-x-2">
                    <button
                      onClick={() =>
                        handleDownload(submission.file_url)
                      }
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg"
                    >
                      Download
                    </button>

                    <button
                      onClick={() =>
                        handleGrade(submission.id)
                      }
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg"
                    >
                      Grade
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="6"
                  className="text-center py-8 text-gray-500"
                >
                  No submissions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SubmissionHistory;