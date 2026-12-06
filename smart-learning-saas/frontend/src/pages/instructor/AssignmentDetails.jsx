import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function AssignmentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAssignment();
  }, []);

  const fetchAssignment = async () => {
    try {
      const res = await api.get(`/instructor/assignments/${id}`);
      setAssignment(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load assignment"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-10">
        Loading...
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="text-center py-10">
        Assignment not found
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-8">

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">
          Assignment Details
        </h1>

        <button
          onClick={() => navigate("/instructor/assignments")}
          className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
        >
          Back
        </button>
      </div>

      <div className="grid grid-cols-2 gap-6">

        <div>
          <p className="text-gray-500">Title</p>
          <h2 className="font-semibold text-lg">
            {assignment.title}
          </h2>
        </div>

        <div>
          <p className="text-gray-500">Course</p>
          <h2 className="font-semibold">
            {assignment.course_name}
          </h2>
        </div>

        <div>
          <p className="text-gray-500">Due Date</p>
          <h2 className="font-semibold">
            {assignment.due_date}
          </h2>
        </div>

        <div>
          <p className="text-gray-500">Total Marks</p>
          <h2 className="font-semibold">
            {assignment.total_marks}
          </h2>
        </div>

        <div className="col-span-2">
          <p className="text-gray-500 mb-2">
            Description
          </p>

          <div className="border rounded-lg p-4 bg-gray-50">
            {assignment.description}
          </div>
        </div>

        <div>
          <p className="text-gray-500">
            Total Submissions
          </p>

          <h2 className="text-2xl font-bold text-blue-600">
            {assignment.total_submissions || 0}
          </h2>
        </div>

        <div>
          <p className="text-gray-500">
            Pending Students
          </p>

          <h2 className="text-2xl font-bold text-red-600">
            {assignment.pending_students || 0}
          </h2>
        </div>

      </div>

      {assignment.attachment && (
        <div className="mt-8">
          <a
            href={assignment.attachment}
            target="_blank"
            rel="noreferrer"
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-lg"
          >
            Download Attachment
          </a>
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-4">

        <button
          onClick={() =>
            navigate(`/instructor/assignments/edit/${assignment.id}`)
          }
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg"
        >
          Edit Assignment
        </button>

        <button
          onClick={() =>
            navigate(`/instructor/assignments/${assignment.id}/submissions`)
          }
          className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-lg"
        >
          View Submissions
        </button>

        <button
          onClick={() =>
            navigate(`/instructor/assignments/${assignment.id}/analytics`)
          }
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-lg"
        >
          Analytics
        </button>

      </div>

    </div>
  );
}

export default AssignmentDetails;