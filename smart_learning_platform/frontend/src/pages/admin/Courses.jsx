
import { useEffect, useState } from "react";
import { RefreshCw, BookOpen } from "lucide-react";

import {
  getAllCourses,
  publishCourse,
  unpublishCourse,
} from "../../api/courseApi";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  const loadCourses = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAllCourses();

      const courseList = Array.isArray(response)
        ? response
        : response.courses || [];

      setCourses(courseList);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load courses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handlePublishToggle = async (course) => {
    setActionLoading(course.id);
    setError("");

    try {
      const isPublished =
        course.is_published === true ||
        course.status === "Published";

      if (isPublished) {
        await unpublishCourse(course.id);
      } else {
        await publishCourse(course.id);
      }

      await loadCourses();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update course status."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const isCoursePublished = (course) =>
    course.is_published === true ||
    course.status === "Published";

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            Manage Courses
          </h1>

          <p className="mt-2 text-secondary">
            View and manage all platform courses.
          </p>
        </div>

        <button
          onClick={loadCourses}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Course Count */}
      <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="rounded-lg bg-purple-100 p-3 text-purple-600">
          <BookOpen size={25} />
        </div>

        <div>
          <p className="text-sm text-secondary">
            Total Courses
          </p>

          <h2 className="text-2xl font-bold text-dark">
            {courses.length}
          </h2>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Courses Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="font-bold text-dark">
            All Courses
          </h2>
        </div>

        {loading ? (
          <p className="p-8 text-center text-secondary">
            Loading courses...
          </p>
        ) : courses.length === 0 ? (
          <p className="p-8 text-center text-secondary">
            No courses found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-secondary">
                <tr>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Course</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Instructor ID</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {courses.map((course) => {
                  const published = isCoursePublished(course);

                  return (
                    <tr
                      key={course.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-6 py-4">
                        {course.id}
                      </td>

                      <td className="max-w-xs px-6 py-4">
                        <p className="font-semibold text-dark">
                          {course.title}
                        </p>

                        <p className="mt-1 truncate text-xs text-secondary">
                          {course.description}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        {course.category || "-"}
                      </td>

                      <td className="px-6 py-4">
                        {course.instructor_id ?? "-"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            published
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {published ? "Published" : "Unpublished"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <button
                          onClick={() =>
                            handlePublishToggle(course)
                          }
                          disabled={actionLoading === course.id}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                            published
                              ? "bg-orange-500 hover:bg-orange-600"
                              : "bg-green-600 hover:bg-green-700"
                          }`}
                        >
                          {actionLoading === course.id
                            ? "Updating..."
                            : published
                              ? "Unpublish"
                              : "Publish"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Courses;
