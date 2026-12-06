import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  ClipboardList,
  Calendar,
  User,
  Flag,
  FolderKanban,
  Clock,
  CheckCircle,
  RefreshCw,
} from "lucide-react";

import API from "../api/axios";
import DashboardLayout from "../layouts/DashboardLayout";

function TaskDetails() {
  const { taskId } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchTaskDetails();
  }, [taskId]);

  const fetchTaskDetails = async () => {
    try {
      setLoading(true);

      const response = await API.get(
        `/taskservice/tasks/${taskId}`
      );

      setTask(response.data);
      setSelectedStatus(response.data.status);
      setError("");
    } catch (err) {
      console.error("Task details error:", err);
      setError("Unable to load task details.");
    } finally {
      setLoading(false);
    }
  };

  const updateTaskStatus = async () => {
    try {
      setUpdating(true);
      setMessage("");
      setError("");

      const response = await API.patch(
        `/taskservice/tasks/${taskId}/status`,
        {
          status: selectedStatus,
        }
      );

      setTask(response.data);
      setSelectedStatus(response.data.status);
      setMessage("Task status updated successfully!");
    } catch (err) {
      console.error("Status update error:", err);
      setError(
        err.response?.data?.detail || "Unable to update task status."
      );
    } finally {
      setUpdating(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "in progress":
        return "bg-blue-100 text-blue-700";
      case "todo":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const getPriorityStyle = (priority) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "bg-red-100 text-red-700";
      case "medium":
        return "bg-yellow-100 text-yellow-700";
      case "low":
        return "bg-green-100 text-green-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Page Header */}
        <div>
          <button
            onClick={() => navigate("/tasks")}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium mb-4"
          >
            <ArrowLeft size={18} />
            Back to Task Board
          </button>

          <h1 className="text-2xl font-bold text-slate-800">
            Task Details
          </h1>

          <p className="text-slate-500 mt-1">
            View and update task information.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-xl p-10 text-center shadow-sm">
            <p className="text-slate-500">
              Loading task details...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl">
            {error}
            <button
              onClick={fetchTaskDetails}
              className="ml-3 underline font-semibold"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && task && (
          <>
            {/* Task Information */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">

              <div className="p-6 border-b border-slate-200">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                  <div>
                    <p className="text-sm text-slate-500 mb-2">
                      Task #{task.id}
                    </p>

                    <h2 className="text-xl font-bold text-slate-800">
                      {task.title}
                    </h2>
                  </div>

                  <span
                    className={`px-4 py-2 rounded-full text-sm font-semibold w-fit ${getStatusStyle(task.status)}`}
                  >
                    {task.status}
                  </span>

                </div>
              </div>

              {/* Description */}
              <div className="p-6 border-b border-slate-200">
                <h3 className="font-semibold text-slate-800 mb-3">
                  Task Description
                </h3>

                <p className="text-slate-600 leading-7">
                  {task.description || "No description available."}
                </p>
              </div>

              {/* Task Information */}
              <div className="p-6">
                <h3 className="font-semibold text-slate-800 mb-5">
                  Task Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  <div className="flex items-start gap-3">
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <FolderKanban className="text-purple-600" size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Project ID</p>
                      <p className="font-semibold text-slate-800">
                        {task.project_id}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <User className="text-blue-600" size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Assigned To</p>
                      <p className="font-semibold text-slate-800">
                        User {task.assigned_to}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-green-50 p-3 rounded-lg">
                      <ClipboardList className="text-green-600" size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Created By</p>
                      <p className="font-semibold text-slate-800">
                        User {task.created_by}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-red-50 p-3 rounded-lg">
                      <Flag className="text-red-600" size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Priority</p>
                      <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${getPriorityStyle(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-yellow-50 p-3 rounded-lg">
                      <Calendar className="text-yellow-600" size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Due Date</p>
                      <p className="font-semibold text-slate-800">
                        {task.due_date || "Not specified"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-slate-100 p-3 rounded-lg">
                      <Clock className="text-slate-600" size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Created At</p>
                      <p className="font-semibold text-slate-800">
                        {task.created_at
                          ? new Date(task.created_at).toLocaleString()
                          : "Not available"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="bg-indigo-50 p-3 rounded-lg">
                      <CheckCircle className="text-indigo-600" size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Last Updated</p>
                      <p className="font-semibold text-slate-800">
                        {task.updated_at
                          ? new Date(task.updated_at).toLocaleString()
                          : "Not available"}
                      </p>
                    </div>
                  </div>

                </div>
              </div>
            </div>

            {/* Update Status */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">

              <div className="flex items-center gap-2 mb-5">
                <RefreshCw size={20} className="text-blue-600" />
                <h3 className="font-semibold text-slate-800">
                  Update Task Status
                </h3>
              </div>

              {message && (
                <div className="bg-green-50 text-green-700 p-3 rounded-lg mb-4">
                  {message}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4">

                <select
                  value={selectedStatus}
                  onChange={(e) => {
                    setSelectedStatus(e.target.value);
                    setMessage("");
                  }}
                  className="flex-1 border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Todo">To Do</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>

                <button
                  onClick={updateTaskStatus}
                  disabled={
                    updating || selectedStatus === task.status
                  }
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed"
                >
                  {updating ? "Updating..." : "Update Status"}
                </button>

              </div>
            </div>
          </>
        )}

      </div>
    </DashboardLayout>
  );
}

export default TaskDetails;