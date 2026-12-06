
import { useEffect, useState } from "react";
import {
  BookOpen,
  GraduationCap,
  ClipboardList,
  Bell,
  RefreshCw,
} from "lucide-react";

import { getAllCourses } from "../../api/courseApi";
import { getMyEnrollments } from "../../api/enrollmentApi";
import { getMyNotifications } from "../../api/notificationApi";

import StatCard from "../../components/StatCard";

const StudentDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        getAllCourses(),
        getMyEnrollments(),
        getMyNotifications(),
      ]);

      if (results[0].status === "fulfilled") {
        const response = results[0].value;

        setCourses(
          Array.isArray(response)
            ? response
            : response.courses || []
        );
      }

      if (results[1].status === "fulfilled") {
        const response = results[1].value;

        setEnrollments(
          Array.isArray(response)
            ? response
            : response.enrollments || []
        );
      }

      if (results[2].status === "fulfilled") {
        const response = results[2].value;

        setNotifications(
          Array.isArray(response)
            ? response
            : response.notifications || []
        );
      }

      if (results.every((result) => result.status === "rejected")) {
        setError("Unable to load student dashboard.");
      }
    } catch (err) {
      setError("Something went wrong while loading dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const stats = [
    {
      title: "Available Courses",
      value: courses.length,
      icon: BookOpen,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "My Enrollments",
      value: enrollments.length,
      icon: GraduationCap,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "My Notifications",
      value: notifications.length,
      icon: Bell,
      color: "bg-pink-100 text-pink-600",
    },
    {
      title: "My Assessments",
      value: enrollments.length,
      icon: ClipboardList,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            Student Dashboard
          </h1>

          <p className="mt-2 text-secondary">
            Welcome back! Continue your learning journey.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-10 text-center text-secondary">
          Loading student dashboard...
        </p>
      ) : (
        <>
          {/* Statistics */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => (
              <StatCard
                key={item.title}
                title={item.title}
                value={item.value}
                icon={item.icon}
                color={item.color}
              />
            ))}
          </div>

          {/* Recent Enrollments */}
          <div className="mb-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-5">
              <h2 className="font-bold text-dark">
                My Recent Enrollments
              </h2>
            </div>

            {enrollments.length === 0 ? (
              <p className="p-8 text-center text-secondary">
                You have not enrolled in any courses yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-secondary">
                    <tr>
                      <th className="px-6 py-4">Enrollment ID</th>
                      <th className="px-6 py-4">Course ID</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Enrolled Date</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {enrollments.slice(0, 5).map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-6 py-4">
                          {item.id}
                        </td>

                        <td className="px-6 py-4">
                          {item.course_id ?? "-"}
                        </td>

                        <td className="px-6 py-4">
                          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                            {item.status || "Enrolled"}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-secondary">
                          {item.created_at
                            ? new Date(
                                item.created_at
                              ).toLocaleDateString()
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recent Notifications */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-5">
              <h2 className="font-bold text-dark">
                Recent Notifications
              </h2>
            </div>

            {notifications.length === 0 ? (
              <p className="p-8 text-center text-secondary">
                No notifications available.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {notifications.slice(0, 5).map((item) => (
                  <div key={item.id} className="px-6 py-4">
                    <p className="text-sm font-medium text-dark">
                      {item.subject ||
                        item.title ||
                        item.message ||
                        "New Notification"}
                    </p>

                    <p className="mt-1 text-xs text-secondary">
                      {item.created_at
                        ? new Date(
                            item.created_at
                          ).toLocaleString()
                        : ""}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default StudentDashboard;
