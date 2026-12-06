
import { useEffect, useState } from "react";
import {
  BookOpen,
  GraduationCap,
  RefreshCw,
  CheckCircle,
} from "lucide-react";

import { getAllCourses } from "../../api/courseApi";
import {
  enrollCourse,
  getMyEnrollments,
} from "../../api/enrollmentApi";

const ExploreCourses = () => {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadCourses = async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.all([
        getAllCourses(),
        getMyEnrollments(),
      ]);

      const courseResponse = results[0];
      const enrollmentResponse = results[1];

      const courseList = Array.isArray(courseResponse)
        ? courseResponse
        : courseResponse.courses || [];

      const enrollmentList = Array.isArray(enrollmentResponse)
        ? enrollmentResponse
        : enrollmentResponse.enrollments || [];

      setCourses(
        courseList.filter(
          (course) =>
            course.is_published === true ||
            course.status === "Published"
        )
      );

      setEnrollments(enrollmentList);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load available courses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const isEnrolled = (courseId) =>
    enrollments.some(
      (item) => Number(item.course_id) === Number(courseId)
    );

  const handleEnroll = async (courseId) => {
    setEnrollingId(courseId);
    setError("");
    setMessage("");

    try {
      await enrollCourse(courseId);

      setMessage("You have successfully enrolled in this course.");

      await loadCourses();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to enroll in this course."
      );
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-dark">
            Explore Courses
          </h1>

          <p className="mt-2 text-secondary">
            Discover courses and start learning new skills.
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
        <div className="mb-5 flex items-center gap-2 rounded-lg bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle size={18} />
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
            Available Courses
          </p>

          <h2 className="text-2xl font-bold text-dark">
            {courses.length}
          </h2>
        </div>
      </div>

      {/* Course List */}
      {loading ? (
        <p className="py-10 text-center text-secondary">
          Loading courses...
        </p>
      ) : courses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <BookOpen
            size={40}
            className="mx-auto mb-3 text-slate-400"
          />

          <h2 className="font-semibold text-dark">
            No Published Courses
          </h2>

          <p className="mt-2 text-sm text-secondary">
            Please check again later for new courses.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {courses.map((course) => {
            const enrolled = isEnrolled(course.id);

            return (
              <div
                key={course.id}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="rounded-lg bg-indigo-100 p-3 text-primary">
                    <GraduationCap size={25} />
                  </div>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    Published
                  </span>
                </div>

                <h2 className="text-xl font-bold text-dark">
                  {course.title}
                </h2>

                <p className="mt-3 line-clamp-3 text-sm leading-6 text-secondary">
                  {course.description || "No description available."}
                </p>

                <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
                  <p className="text-secondary">
                    Category:{" "}
                    <span className="font-medium text-dark">
                      {course.category || "-"}
                    </span>
                  </p>

                  <p className="text-secondary">
                    Instructor ID:{" "}
                    <span className="font-medium text-dark">
                      {course.instructor_id ?? "-"}
                    </span>
                  </p>
                </div>

                <button
                  onClick={() => handleEnroll(course.id)}
                  disabled={enrolled || enrollingId === course.id}
                  className={`mt-5 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 ${
                    enrolled
                      ? "bg-green-600"
                      : "bg-primary hover:bg-indigo-700"
                  }`}
                >
                  {enrolled ? (
                    <>
                      <CheckCircle size={17} />
                      Already Enrolled
                    </>
                  ) : enrollingId === course.id ? (
                    "Enrolling..."
                  ) : (
                    "Enroll Now"
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ExploreCourses;
