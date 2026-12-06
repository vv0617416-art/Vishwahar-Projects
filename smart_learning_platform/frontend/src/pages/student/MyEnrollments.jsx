
import { useEffect, useState } from "react";
import {
  RefreshCw,
  GraduationCap,
  BookOpen,
} from "lucide-react";

import { getMyEnrollments } from "../../api/enrollmentApi";
import { getAllCourses } from "../../api/courseApi";

const MyEnrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEnrollments = async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.all([
        getMyEnrollments(),
        getAllCourses(),
      ]);

      const enrollmentResponse = results[0];
      const courseResponse = results[1];

      setEnrollments(
        Array.isArray(enrollmentResponse)
          ? enrollmentResponse
          : enrollmentResponse.enrollments || []
      );

      setCourses(
        Array.isArray(courseResponse)
          ? courseResponse
          : courseResponse.courses || []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load your enrollments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnrollments();
  }, []);

  const getCourseTitle = (courseId) => {
    const course = courses.find(
      (item) => Number(item.id) === Number(courseId)
    );

    return course?.title || `Course #${courseId}`;
  };

  const getStatusStyle = (status) => {
    const normalizedStatus = (status || "").toLowerCase();

    if (
      normalizedStatus === "active" ||
      normalizedStatus === "enrolled" ||
      normalizedStatus === "confirmed"
    ) {
      return "bg-green-100 text-green-700";
    }

    if (normalizedStatus === "completed") {
      return "bg-blue-100 text-blue-700";
    }

    if (normalizedStatus === "cancelled") {
      return "bg-red-100 text-red-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            My Enrollments
          </h1>

          <p className="mt-2 text-secondary">
            Track all the courses you have enrolled in.
          </p>
        </div>

        <button
          onClick={loadEnrollments}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="rounded-lg bg-green-100 p-3 text-green-600">
          <GraduationCap size={25} />
        </div>

        <div>
          <p className="text-sm text-secondary">
            Total Enrollments
          </p>

          <h2 className="text-2xl font-bold text-dark">
            {enrollments.length}
          </h2>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Enrollment Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">
          <BookOpen size={22} className="text-primary" />

          <h2 className="font-bold text-dark">
            Enrolled Courses
          </h2>
        </div>

        {loading ? (
          <p className="p-8 text-center text-secondary">
            Loading enrollments...
          </p>
        ) : enrollments.length === 0 ? (
          <div className="p-10 text-center">
            <GraduationCap
              size={40}
              className="mx-auto mb-3 text-slate-400"
            />

            <h3 className="font-semibold text-dark">
              No Enrollments Found
            </h3>

            <p className="mt-2 text-sm text-secondary">
              Explore courses and enroll to start learning.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-secondary">
                <tr>
                  <th className="px-6 py-4">Enrollment ID</th>
                  <th className="px-6 py-4">Course</th>
                  <th className="px-6 py-4">Course ID</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Enrollment Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {enrollments.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      {item.id}
                    </td>

                    <td className="px-6 py-4 font-medium text-dark">
                      {getCourseTitle(item.course_id)}
                    </td>

                    <td className="px-6 py-4">
                      {item.course_id ?? "-"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          item.status
                        )}`}
                      >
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
    </div>
  );
};

export default MyEnrollments;
