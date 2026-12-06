
import { useEffect, useState } from "react";
import {
  BookOpen,
  BookCheck,
  FileEdit,
  ClipboardList,
  RefreshCw,
} from "lucide-react";

import { getAllCourses } from "../../api/courseApi";
import { getAllAssessments } from "../../api/assessmentApi";
import StatCard from "../../components/StatCard";
import { useAuth } from "../../context/AuthContext";

const InstructorDashboard = () => {
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        getAllCourses(),
        getAllAssessments(),
      ]);

      // Load instructor courses
      if (results[0].status === "fulfilled") {
        const response = results[0].value;

        const courseList = Array.isArray(response)
          ? response
          : response.courses || [];

        const instructorCourses = courseList.filter(
          (course) =>
            Number(course.instructor_id) === Number(user?.id)
        );

        setCourses(instructorCourses);
      } else {
        setCourses([]);
      }

      // Load assessments
      if (results[1].status === "fulfilled") {
        const response = results[1].value;

        const assessmentList = Array.isArray(response)
          ? response
          : response.assessments || [];

        setAssessments(assessmentList);
      } else {
        setAssessments([]);
      }

      if (
        results.every((result) => result.status === "rejected")
      ) {
        setError("Unable to load instructor dashboard.");
      }
    } catch (err) {
      console.error("Dashboard error:", err);
      setError("Something went wrong while loading dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      loadDashboard();
    }
  }, [user?.id]);

  // Published courses
  const publishedCourses = courses.filter(
    (course) =>
      course.is_published === true ||
      course.status === "Published"
  );

  // Draft courses
  const draftCourses =
    courses.length - publishedCourses.length;

  // Instructor course IDs
  const instructorCourseIds = new Set(
    courses.map((course) => Number(course.id))
  );

  // Assessments belonging to instructor courses
  const instructorAssessments = assessments.filter(
    (assessment) =>
      instructorCourseIds.has(Number(assessment.course_id))
  );

  const stats = [
    {
      title: "My Courses",
      value: courses.length,
      icon: BookOpen,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Published Courses",
      value: publishedCourses.length,
      icon: BookCheck,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Draft Courses",
      value: draftCourses,
      icon: FileEdit,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Total Assessments",
      value: instructorAssessments.length,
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
            Instructor Dashboard
          </h1>

          <p className="mt-2 text-secondary">
            Welcome back, {user?.name || "Instructor"}!
            Manage your courses and assessments here.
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

      {/* Statistics */}
      {loading ? (
        <p className="py-10 text-center text-secondary">
          Loading dashboard...
        </p>
      ) : (
        <>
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

          {/* My Courses */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-5">
              <h2 className="font-bold text-dark">
                My Recent Courses
              </h2>
            </div>

            {courses.length === 0 ? (
              <p className="p-8 text-center text-secondary">
                You have not created any courses yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-secondary">
                    <tr>
                      <th className="px-6 py-4">Course ID</th>
                      <th className="px-6 py-4">Course Title</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {courses.slice(0, 5).map((course) => {
                      const isPublished =
                        course.is_published === true ||
                        course.status === "Published";

                      return (
                        <tr
                          key={course.id}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-6 py-4">
                            {course.id}
                          </td>

                          <td className="px-6 py-4 font-medium text-dark">
                            {course.title}
                          </td>

                          <td className="px-6 py-4">
                            {course.category || "-"}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                isPublished
                                  ? "bg-green-100 text-green-700"
                                  : "bg-orange-100 text-orange-700"
                              }`}
                            >
                              {isPublished
                                ? "Published"
                                : "Draft"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default InstructorDashboard;
