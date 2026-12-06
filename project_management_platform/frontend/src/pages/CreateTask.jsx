import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";

import API from "../api/axios";
import DashboardLayout from "../layouts/DashboardLayout";

function CreateTask() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    project_id: 1,
    title: "",
    description: "",
    assigned_to: 1,
    priority: "Medium",
    due_date: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const payload = {
        ...formData,
        project_id: Number(formData.project_id),
        assigned_to: Number(formData.assigned_to),
      };

      await API.post("/taskservice/tasks/", payload);

      alert("Task created successfully!");

      navigate("/tasks");
    } catch (err) {
      console.error("Create task error:", err);

      setError(
        err.response?.data?.detail
          ? JSON.stringify(err.response.data.detail)
          : "Unable to create task. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">

        {/* Header */}
        <div>
          <button
            onClick={() => navigate("/tasks")}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium mb-4"
          >
            <ArrowLeft size={18} />
            Back to Task Board
          </button>

          <h1 className="text-2xl font-bold text-slate-800">
            Create New Task
          </h1>

          <p className="text-slate-500 mt-1">
            Add a new task to your project.
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Project ID */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Project ID
              </label>

              <input
                type="number"
                name="project_id"
                value={formData.project_id}
                onChange={handleChange}
                min="1"
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Task Title */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Task Title
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter task title"
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter task description"
                rows="4"
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Assigned To */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Assigned To (User ID)
              </label>

              <input
                type="number"
                name="assigned_to"
                value={formData.assigned_to}
                onChange={handleChange}
                min="1"
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Priority
              </label>

              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Due Date
              </label>

              <input
                type="date"
                name="due_date"
                value={formData.due_date}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">

              <button
                type="submit"
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-slate-400"
              >
                <Save size={18} />
                {loading ? "Creating..." : "Create Task"}
              </button>

              <button
                type="button"
                onClick={() => navigate("/tasks")}
                className="px-6 py-3 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 font-medium"
              >
                Cancel
              </button>

            </div>

          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default CreateTask;