import { useEffect, useState } from "react";
import {
  Users,
  BookOpen,
  GraduationCap,
  ClipboardList,
  Bell,
  RefreshCw,
} from "lucide-react";

import StatCard from "../../components/StatCard";

import { getUserSummary } from "../../api/authApi";
import { getAllCourses } from "../../api/courseApi";
import { getEnrollmentSummary } from "../../api/enrollmentApi";
import { getAssessmentSummary } from "../../api/assessmentApi";
import { getNotificationSummary } from "../../api/notificationApi";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    courses: 0,
    enrollments: 0,
    assessments: 0,
    notifications: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        getUserSummary(),
        getAllCourses(),
        getEnrollmentSummary(),
        getAssessmentSummary(),
        getNotificationSummary(),
      ]);

      const [
        usersResult,
        coursesResult,
        enrollmentsResult,
        assessmentsResult,
        notificationsResult,
      ] = results;

      const getValue = (result, keys) => {
        if (result.status !== "fulfilled") return 0;

        const data = result.value;

        for (const key of keys) {
          if (typeof data?.[key] === "number") {
            return data[key];
          }
        }

        return 0;
      };

      const courses =
        coursesResult.status === "fulfilled"
          ? coursesResult.value
          : [];

      setStats({
        users: getValue(usersResult, [
          "total_users",
          "total",
          "user_count",
        ]),

        courses: Array.isArray(courses)
          ? courses.length
          : getValue(coursesResult, [
              "total_courses",
              "total",
            ]),

        enrollments: getValue(enrollmentsResult, [
          "total_enrollments",
          "total",
          "enrollment_count",
        ]),

        assessments: getValue(assessmentsResult, [
          "total_assessments",
          "total",
          "assessment_count",
        ]),

        notifications: getValue(notificationsResult, [
          "total_notifications",
          "total",
          "notification_count",
        ]),
      });

      if (results.every((result) => result.status === "rejected")) {
        setError("Unable to load dashboard data.");
      }
    } catch (err) {
      setError("Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const cards = [
    {
      title: "Total Users",
      value: stats.users,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Courses",
      value: stats.courses,
      icon: BookOpen,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Total Enrollments",
      value: stats.enrollments,
      icon: GraduationCap,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Total Assessments",
      value: stats.assessments,
      icon: ClipboardList,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Total Notifications",
      value: stats.notifications,
      icon: Bell,
      color: "bg-pink-100 text-pink-600",
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-secondary">
            Welcome to Smart Learning Platform.
            Manage and monitor your platform here.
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

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Statistics */}
      {loading ? (
        <p className="py-10 text-center text-secondary">
          Loading dashboard statistics...
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <StatCard
              key={card.title}
              title={card.title}
              value={card.value}
              icon={card.icon}
              color={card.color}
            />
          ))}
        </div>
      )}

      {/* Overview */}
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-dark">
          Platform Overview
        </h2>

        <p className="mt-2 text-sm leading-6 text-secondary">
          As an administrator, you can manage users, courses,
          enrollments, assessments and notifications. You can
          also monitor platform analytics and overall activity.
        </p>
      </div>
    </div>
  );
};

export default AdminDashboard;