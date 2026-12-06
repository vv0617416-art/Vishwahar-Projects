
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ListTodo,
  CheckCircle,
  Clock,
  AlertCircle,
  Eye,
  RefreshCw,
} from "lucide-react";

import API from "../api/axios";
import DashboardLayout from "../layouts/DashboardLayout";

function MemberDashboard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [statusErrors, setStatusErrors] = useState({});

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetchMyTasks();
  }, []);

  const fetchMyTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const organizationResponse = await API.get(
        "/authservice/organizations/"
      );

      const organizations = organizationResponse.data;

      if (!organizations || organizations.length === 0) {
        setError("No organization found.");
        setTasks([]);
        return;
      }

      const organizationId = organizations[0].id;

      const projectsResponse = await API.get(
        "/projectservice/projects/",
        {
          params: {
            organization_id: organizationId,
          },
        }
      );

      const projects = Array.isArray(projectsResponse.data)
        ? projectsResponse.data
        : projectsResponse.data.projects || [];

      const taskResponses = await Promise.all(
        projects.map((project) =>
          API.get("/taskservice/tasks/", {
            params: {
              project_id: project.id,
            },
          })
        )
      );

      const allTasks = taskResponses.flatMap((response) =>
        Array.isArray(response.data)
          ? response.data
          : response.data.tasks || []
      );

      const myTasks = allTasks.filter(
        (task) => Number(task.assigned_to) === Number(user.id)
      );

      setTasks(myTasks);

    } catch (err) {
      console.error("Member dashboard error:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load your tasks."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (taskId, newStatus) => {
    const currentTask = tasks.find(
      (task) => task.id === taskId
    );

    if (!currentTask || currentTask.status === newStatus) {
      return;
    }

    try {
      setUpdatingTaskId(taskId);

      setStatusErrors((previous) => ({
        ...previous,
        [taskId]: "",
      }));

      const response = await API.patch(
        `/taskservice/tasks/${taskId}/status`,
        {
          status: newStatus,
        }
      );

      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                ...response.data,
                status: response.data?.status || newStatus,
              }
            : task
        )
      );

    } catch (err) {
      console.error("Task status update error:", err);

      setStatusErrors((previous) => ({
        ...previous,
        [taskId]:
          err.response?.data?.detail ||
          "Unable to update task status.",
      }));
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const completedTasks = tasks.filter(
    (task) => task.status?.toLowerCase() === "completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) =>
      task.status?.toLowerCase() === "todo" ||
      task.status?.toLowerCase() === "in progress"
  ).length;

  const stats = [
    {
      title: "My Tasks",
      value: tasks.length,
      icon: ListTodo,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Completed Tasks",
      value: completedTasks,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Pending Tasks",
      value: pendingTasks,
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-700";

      case "in progress":
        return "bg-blue-100 text-blue-700";

      default:
        return "bg-orange-100 text-orange-700";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Team Member Dashboard
            </h1>

            <p className="text-slate-500 mt-1">
              Welcome, {user.name || "Team Member"}! Track your assigned tasks.
            </p>
          </div>

          <button
            onClick={fetchMyTasks}
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh Tasks
          </button>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl p-10 text-center shadow-sm">
            Loading your dashboard...
          </div>
        ) : (
          <>
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
                {error}

                <button
                  onClick={fetchMyTasks}
                  className="ml-3 underline font-semibold"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Dashboard Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {stats.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="bg-white rounded-xl p-6 shadow-sm border border-slate-100"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-500">
                          {item.title}
                        </p>

                        <h2 className="text-3xl font-bold text-slate-800 mt-2">
                          {item.value}
                        </h2>
                      </div>

                      <div className={`p-4 rounded-xl ${item.color}`}>
                        <Icon size={25} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* My Assigned Tasks */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100">

              <div className="p-6 border-b border-slate-100">
                <h2 className="text-lg font-bold text-slate-800">
                  My Assigned Tasks
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  View your tasks and update their status.
                </p>
              </div>

              {tasks.length === 0 ? (
                <div className="p-8 text-center text-slate-500">
                  <AlertCircle className="mx-auto mb-2" size={28} />

                  <p className="font-medium">
                    No tasks assigned to you.
                  </p>

                  <p className="text-sm mt-1">
                    Your assigned tasks will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">

                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="p-5 space-y-4"
                    >

                      {/* Task Information */}
                      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">

                        <div className="flex-1">
                          <h3 className="font-semibold text-slate-800 text-lg">
                            {task.title}
                          </h3>

                          <p className="text-sm text-slate-500 mt-1">
                            {task.description || "No description"}
                          </p>

                          <div className="flex flex-wrap gap-3 mt-3 text-xs text-slate-500">
                            <span>
                              Task ID: #{task.id}
                            </span>

                            <span>
                              Priority: {task.priority || "Medium"}
                            </span>

                            <span>
                              Due Date: {task.due_date || "Not specified"}
                            </span>
                          </div>
                        </div>

                        {/* Current Status */}
                        <div>
                          <span
                            className={`text-xs font-semibold px-3 py-2 rounded-full whitespace-nowrap ${getStatusColor(task.status)}`}
                          >
                            {task.status || "Todo"}
                          </span>
                        </div>
                      </div>

                      {/* Update Status and View Details */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3">

                        <div className="flex-1">
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Update Task Status
                          </label>

                          <select
                            value={task.status || "Todo"}
                            onChange={(e) =>
                              handleStatusUpdate(
                                task.id,
                                e.target.value
                              )
                            }
                            disabled={
                              updatingTaskId === task.id ||
                              task.status?.toLowerCase() === "completed"
                            }
                            className="w-full sm:max-w-xs border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:cursor-not-allowed"
                          >
                            <option value="Todo">
                              Todo
                            </option>

                            <option value="In Progress">
                              In Progress
                            </option>

                            <option value="Completed">
                              Completed
                            </option>
                          </select>

                          {updatingTaskId === task.id && (
                            <p className="text-xs text-blue-600 mt-1">
                              Updating status...
                            </p>
                          )}

                          {statusErrors[task.id] && (
                            <p className="text-xs text-red-600 mt-1">
                              {statusErrors[task.id]}
                            </p>
                          )}

                          {task.status?.toLowerCase() === "completed" && (
                            <p className="text-xs text-green-600 mt-1">
                              Task completed.
                            </p>
                          )}
                        </div>

                        <Link
                          to={`/tasks/${task.id}`}
                          className="inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 rounded-lg text-sm font-semibold"
                        >
                          <Eye size={17} />
                          View Details
                        </Link>

                      </div>

                    </div>
                  ))}

                </div>
              )}

            </div>
          </>
        )}

      </div>
    </DashboardLayout>
  );
}

export default MemberDashboard;
