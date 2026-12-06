
import { useEffect, useState } from "react";
import {
  RefreshCw,
  BookOpen,
  Upload,
  EyeOff,
} from "lucide-react";

import {
  getAllCourses,
  publishCourse,
  unpublishCourse,
} from "../../api/courseApi";

import { useAuth } from "../../context/AuthContext";

const MyCourses = () => {
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadCourses = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAllCourses();

      const courseList = Array.isArray(response)
        ? response
        : response.courses || [];

      const myCourses = courseList.filter(
        (course) =>
          Number(course.instructor_id) === Number(user?.id)
      );

      setCourses(myCourses);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load your courses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      loadCourses();
    }
  }, [user?.id]);

  const isPublished = (course) =>
    course.is_published === true ||
    course.status === "Published";

  const handlePublish = async (course) => {
    setActionLoading(course.id);
    setError("");
    setMessage("");

    try {
      if (isPublished(course)) {
        await unpublishCourse(course.id);
        setMessage("Course unpublished successfully.");
      } else {
        await publishCourse(course.id);
        setMessage("Course published successfully.");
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

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            My Courses
          </h1>

          <p className="mt-2 text-secondary">
            View and manage the courses you have created.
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

      {/* Messages */}
      {message && (
        <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Course Count */}
      <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="rounded-lg bg-indigo-100 p-3 text-primary">
          <BookOpen size={25} />
        </div>

        <div>
          <p className="text-sm text-secondary">
            Total My Courses
          </p>

          <h2 className="text-2xl font-bold text-dark">
            {courses.length}
          </h2>
        </div>
      </div>

      {/* Courses */}
      {loading ? (
        <p className="py-10 text-center text-secondary">
          Loading your courses...
        </p>
      ) : courses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <BookOpen
            size={40}
            className="mx-auto mb-3 text-slate-400"
          />

          <h2 className="font-semibold text-dark">
            No Courses Found
          </h2>

          <p className="mt-2 text-sm text-secondary">
            You have not created any courses yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {courses.map((course) => {
            const published = isPublished(course);

            return (
              <div
                key={course.id}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-primary">
                      COURSE #{course.id}
                    </p>

                    <h2 className="mt-2 text-xl font-bold text-dark">
                      {course.title}
                    </h2>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      published
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {published ? "Published" : "Draft"}
                  </span>
                </div>

                <p className="mb-4 line-clamp-3 text-sm leading-6 text-secondary">
                  {course.description || "No description available."}
                </p>

                <div className="mb-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-secondary">
                      Category
                    </p>

                    <p className="mt-1 text-sm font-medium text-dark">
                      {course.category || "-"}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handlePublish(course)}
                  disabled={actionLoading === course.id}
                  className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-white disabled:opacity-60 ${
                    published
                      ? "bg-orange-500 hover:bg-orange-600"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  {published ? (
                    <EyeOff size={17} />
                  ) : (
                    <Upload size={17} />
                  )}

                  {actionLoading === course.id
                    ? "Updating..."
                    : published
                    ? "Unpublish Course"
                    : "Publish Course"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyCourses;
