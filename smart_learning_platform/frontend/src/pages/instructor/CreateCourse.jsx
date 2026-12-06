
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookPlus, ArrowLeft } from "lucide-react";

import { createCourse } from "../../api/courseApi";

const CreateCourse = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    duration: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const courseData = {
        ...formData,
        duration: Number(formData.duration),
      };

      await createCourse(courseData);

      alert("Course created successfully!");

      navigate("/instructor/courses");

    } catch (err) {
      const detail = err.response?.data?.detail;

      if (Array.isArray(detail)) {
        const errorMessages = detail.map((item) => {
          const field = Array.isArray(item.loc)
            ? item.loc.join(" → ")
            : "Field";

          return `${field}: ${item.msg || "Invalid value"}`;
        });

        setError(errorMessages.join(", "));

      } else if (typeof detail === "string") {
        setError(detail);

      } else {
        setError(
          "Unable to create course. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div>

      {/* Header */}
      <div className="mb-8 flex items-center gap-4">

        <button
          type="button"
          onClick={() => navigate("/instructor/courses")}
          className="rounded-lg border border-slate-300 bg-white p-3 text-secondary hover:bg-slate-50"
        >
          <ArrowLeft size={20} />
        </button>

        <div>
          <h1 className="text-3xl font-bold text-dark">
            Create New Course
          </h1>

          <p className="mt-2 text-secondary">
            Add a new course to the Smart Learning Platform.
          </p>
        </div>

      </div>

      {/* Form */}
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm">

        <div className="mb-6 flex items-center gap-3">

          <div className="rounded-lg bg-indigo-100 p-3 text-primary">
            <BookPlus size={24} />
          </div>

          <h2 className="text-lg font-bold text-dark">
            Course Information
          </h2>

        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Course Title */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-dark">
              Course Title
            </label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter course title"
              minLength={3}
              maxLength={150}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm focus:border-primary"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-dark">
              Course Description
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe what students will learn..."
              rows={5}
              required
              className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm focus:border-primary"
            />
          </div>

          {/* Category */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-dark">
              Category
            </label>

            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              placeholder="Example: Programming, AI, Database"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm focus:border-primary"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-dark">
              Course Duration (Hours)
            </label>

            <input
              type="number"
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              placeholder="Example: 40"
              min="1"
              step="1"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm focus:border-primary"
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6">

            <button
              type="button"
              onClick={() => navigate("/instructor/courses")}
              className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-secondary hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating..." : "Create Course"}
            </button>

          </div>

        </form>

      </div>

    </div>
  );
};

export default CreateCourse;
