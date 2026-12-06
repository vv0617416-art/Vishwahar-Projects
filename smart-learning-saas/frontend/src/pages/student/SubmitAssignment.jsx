import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function SubmitAssignment() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      toast.error("Please select a file");
      return;
    }

    try {
      setLoading(true);

      // Upload File
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await api.post(
        "/assignment-submissions/upload-file",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const fileUrl =
        uploadRes.data.file_url ||
        uploadRes.data.url ||
        uploadRes.data.path;

      // Create Submission
      await api.post("/assignment-submissions/", {
        assignment_id: Number(id),
        submission_text: "",
        file_url: fileUrl,
        original_file_name: file.name,
      });

      toast.success("Assignment submitted successfully");
      navigate("/student/assignments");
    } catch (err) {
      console.log(JSON.stringify(err.response?.data, null, 2));

      toast.error(
        typeof err.response?.data?.detail === "string"
          ? err.response.data.detail
          : "Submission failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow">
      <h1 className="text-3xl font-bold mb-6">
        Submit Assignment
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block mb-2 font-medium">
            Assignment ID
          </label>

          <input
            type="text"
            value={id}
            readOnly
            className="w-full border rounded-lg p-3 bg-gray-100"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Upload Assignment
          </label>

          <input
            type="file"
            accept=".pdf,.doc,.docx,.zip"
            onChange={handleFileChange}
            className="w-full border rounded-lg p-3"
          />
        </div>

        {file && (
          <div className="text-sm text-green-600">
            Selected File: <strong>{file.name}</strong>
          </div>
        )}

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Assignment"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/student/assignments")}
            className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default SubmitAssignment;