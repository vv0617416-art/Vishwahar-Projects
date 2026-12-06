
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardList,
  Clock,
  CheckCircle,
  Calendar,
  User,
  Eye,
} from "lucide-react";

import API from "../api/axios";
import DashboardLayout from "../layouts/DashboardLayout";

function TaskBoard() {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);

      const response = await API.get("/taskservice/tasks/", {
        params: {
          project_id: 2,
        },
      });

      setTasks(response.data);
      setError("");
    } catch (err) {
      console.error("Task loading error:", err);
      setError("Unable to load tasks. Please check the backend services.");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: "To Do",
      status: "Todo",
      icon: <ClipboardList size={20} />,
      color: "bg-slate-100",
    },
    {
      title: "In Progress",
      status: "In Progress",
      icon: <Clock size={20} />,
      color: "bg-blue-50",
    },
    {
      title: "Completed",
      status: "Completed",
      icon: <CheckCircle size={20} />,
      color: "bg-green-50",
    },
  ];

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case "high":
        return "bg-red-100 text-red-700";
      case "medium":
        return "bg-yellow-100 text-yellow-700";
      case "low":
        return "bg-green-100 text-green-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Task Board
            </h1>
            <p className="text-slate-500 mt-1">
              Manage and track your project tasks.
            </p>
          </div>

          <div className="bg-white px-5 py-3 rounded-xl shadow-sm border border-slate-200">
            <p className="text-sm text-slate-500">Total Tasks</p>
            <p className="text-2xl font-bold text-slate-800">
              {tasks.length}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl p-10 text-center shadow-sm">
            <p className="text-slate-500">Loading tasks...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-600 p-5 rounded-xl">
            {error}
            <button
              onClick={fetchTasks}
              className="ml-3 underline font-semibold"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {columns.map((column) => {
              const columnTasks = tasks.filter(
                (task) =>
                  task.status?.toLowerCase() ===
                  column.status.toLowerCase()
              );

              return (
                <div
                  key={column.status}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-600">
                        {column.icon}
                      </span>

                      <h2 className="font-semibold text-slate-800">
                        {column.title}
                      </h2>
                    </div>

                    <span className="bg-white px-3 py-1 rounded-full text-sm font-semibold text-slate-600">
                      {columnTasks.length}
                    </span>
                  </div>

                  <div className={`${column.color} rounded-xl p-3 min-h-64 space-y-3`}>
                    {columnTasks.length === 0 ? (
                      <div className="text-center py-10 text-sm text-slate-400">
                        No tasks available
                      </div>
                    ) : (
                      columnTasks.map((task) => (
                        <div
                          key={task.id}
                          className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 hover:shadow-md transition"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold text-slate-800">
                              {task.title}
                            </h3>

                            <span className="text-xs text-slate-400">
                              #{task.id}
                            </span>
                          </div>

                          <p className="text-sm text-slate-500 mt-2 line-clamp-2">
                            {task.description || "No description available"}
                          </p>

                          <div className="mt-4">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-semibold ${getPriorityColor(task.priority)}`}
                            >
                              {task.priority}
                            </span>
                          </div>

                          <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                            <div className="flex items-center gap-1 text-xs text-slate-500">
                              <User size={14} />
                              User {task.assigned_to}
                            </div>

                            <div className="flex items-center gap-1 text-xs text-slate-500">
                              <Calendar size={14} />
                              {task.due_date || "No due date"}
                            </div>
                          </div>

                          <button
                            onClick={() => navigate(`/tasks/${task.id}`)}
                            className="mt-4 w-full flex items-center justify-center gap-2 bg-blue-50 text-blue-600 py-2 rounded-lg text-sm font-medium hover:bg-blue-100"
                          >
                            <Eye size={16} />
                            View Details
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default TaskBoard;
