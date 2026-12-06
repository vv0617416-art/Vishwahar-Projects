import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { createExam } from "../../services/examService";

function CreateExam() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    course_id: "",
    title: "",
    description: "",
    duration: "",
    total_marks: "",
    start_time: "",
    end_time: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await createExam({
        ...formData,
        course_id: Number(formData.course_id),
        duration: Number(formData.duration),
        total_marks: Number(formData.total_marks),
      });

      toast.success("Exam created successfully");
      navigate("/instructor/exams");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.detail || "Failed to create exam");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">

      <h1 className="text-3xl font-bold mb-6">
        Create Exam
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow rounded-lg p-6 space-y-4"
      >

        <div>
          <label className="block mb-1 font-medium">
            Course ID
          </label>

          <input
            type="number"
            name="course_id"
            value={formData.course_id}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Exam Title
          </label>

          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Description
          </label>

          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full border rounded p-2"
            rows="4"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Duration (Minutes)
          </label>

          <input
            type="number"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Total Marks
          </label>

          <input
            type="number"
            name="total_marks"
            value={formData.total_marks}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            Start Time
          </label>

          <input
            type="datetime-local"
            name="start_time"
            value={formData.start_time}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">
            End Time
          </label>

          <input
            type="datetime-local"
            name="end_time"
            value={formData.end_time}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Exam"}
        </button>

      </form>

    </div>
  );
}

export default CreateExam;