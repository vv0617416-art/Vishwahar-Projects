import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getExam, updateExam } from "../../services/examService";

function EditExam() {
  const { id } = useParams();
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

  useEffect(() => {
    loadExam();
  }, []);

  const loadExam = async () => {
    try {
      const res = await getExam(id);

      setFormData({
        course_id: res.data.course_id,
        title: res.data.title,
        description: res.data.description,
        duration: res.data.duration,
        total_marks: res.data.total_marks,
        start_time: res.data.start_time?.slice(0, 16),
        end_time: res.data.end_time?.slice(0, 16),
      });
    } catch (err) {
      console.log(err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await updateExam(id, formData);

      alert("Exam Updated Successfully");

      navigate("/instructor/exams");
    } catch (err) {
      console.log(err);
      alert("Failed to update exam");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">

      <h1 className="text-3xl font-bold mb-6">
        Edit Exam
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow space-y-4"
      >

        <div>
          <label className="block mb-1">Course ID</label>
          <input
            type="number"
            name="course_id"
            value={formData.course_id}
            onChange={handleChange}
            className="w-full border rounded p-2"
          />
        </div>

        <div>
          <label className="block mb-1">Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full border rounded p-2"
          />
        </div>

        <div>
          <label className="block mb-1">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full border rounded p-2"
            rows="4"
          />
        </div>

        <div>
          <label className="block mb-1">Duration</label>
          <input
            type="number"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            className="w-full border rounded p-2"
          />
        </div>

        <div>
          <label className="block mb-1">Total Marks</label>
          <input
            type="number"
            name="total_marks"
            value={formData.total_marks}
            onChange={handleChange}
            className="w-full border rounded p-2"
          />
        </div>

        <div>
          <label className="block mb-1">Start Time</label>
          <input
            type="datetime-local"
            name="start_time"
            value={formData.start_time}
            onChange={handleChange}
            className="w-full border rounded p-2"
          />
        </div>

        <div>
          <label className="block mb-1">End Time</label>
          <input
            type="datetime-local"
            name="end_time"
            value={formData.end_time}
            onChange={handleChange}
            className="w-full border rounded p-2"
          />
        </div>

        <button
          type="submit"
          className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
        >
          Update Exam
        </button>

      </form>

    </div>
  );
}

export default EditExam;