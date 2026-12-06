import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse]       = useState(null);
  const [lessons, setLessons]     = useState([]);
  const [enrolled, setEnrolled]   = useState(false);
  const [loading, setLoading]     = useState(true);
  const [msg, setMsg]             = useState("");
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch(`/courses/${courseId}`, { token }),
      apiFetch(`/lessons/course/${courseId}`, { token }).catch(() => []),
      apiFetch("/enrollments/me", { token }).catch(() => []),
    ]).then(([courseData, lessonsData, myEnrollments]) => {
      setCourse(courseData);
      setLessons(lessonsData);
      setEnrolled(myEnrollments.some(e => e.course_id === Number(courseId)));
    }).catch(e => setMsg(e.message))
      .finally(() => setLoading(false));
  }, [courseId]);

  const handleEnroll = async () => {
    setEnrolling(true);
    setMsg("");
    try {
      await apiFetch(`/enrollments/${courseId}`, { method: "POST", token });
      setEnrolled(true);
      setMsg("✅ Enrolled successfully! All lessons are now unlocked.");
      // Reload lessons (may now include locked ones)
      const allLessons = await apiFetch(`/lessons/course/${courseId}`, { token });
      setLessons(allLessons);
    } catch (e) {
      setMsg(`❌ ${e.message}`);
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
    </div>
  );

  if (!course) return (
    <div className="text-center py-20 text-gray-400">
      <div className="text-5xl mb-3">🔍</div>
      <p>Course not found.</p>
    </div>
  );

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Back */}
      <button onClick={() => navigate("/app/courses")}
        className="text-sm text-indigo-600 hover:underline flex items-center gap-1">
        ← Back to Courses
      </button>

      {/* Course Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {course.thumbnail_url ? (
          <img src={course.thumbnail_url} alt={course.title}
            className="w-full h-52 object-cover"
            onError={e => { e.target.style.display = "none"; }} />
        ) : (
          <div className="w-full h-52 bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center text-7xl">
            🎓
          </div>
        )}
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex-1">
              {course.category && (
                <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-medium mb-2 inline-block">
                  {course.category}
                </span>
              )}
              <h1 className="text-2xl font-bold text-gray-800 mt-1">{course.title}</h1>
              <p className="text-gray-500 text-sm mt-2">{course.description || "No description provided."}</p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-2xl font-bold text-indigo-600 mb-2">
                {course.price > 0 ? `₹${course.price}` : "Free"}
              </div>
              {enrolled ? (
                <span className="inline-block bg-green-50 text-green-700 border border-green-200 px-4 py-2 rounded-lg text-sm font-semibold">
                  ✅ Enrolled
                </span>
              ) : (
                <button onClick={handleEnroll} disabled={enrolling}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-6 py-2 rounded-lg text-sm font-semibold transition">
                  {enrolling ? "Enrolling..." : "Enroll Now →"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {msg && (
        <div className={`px-4 py-2.5 rounded-lg text-sm ${
          msg.startsWith("✅") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"
        }`}>{msg}</div>
      )}

      {/* Lessons */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800 text-lg">
            📋 Course Lessons <span className="text-gray-400 font-normal text-sm ml-1">({lessons.length})</span>
          </h2>
          {!enrolled && (
            <span className="text-xs text-gray-400 bg-gray-50 border border-gray-200 px-2 py-1 rounded">
              🔒 Enroll to unlock all lessons
            </span>
          )}
        </div>

        {lessons.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <div className="text-3xl mb-2">📭</div>
            <p className="text-sm">No lessons added yet.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {lessons.map((lesson, idx) => (
              <div key={lesson.id}
                onClick={() => lesson.video_url && navigate(`/app/courses/${courseId}/lessons/${lesson.id}`)}
                className={`flex items-center gap-4 p-3 rounded-lg border transition ${
                  lesson.video_url
                    ? "border-gray-100 hover:border-indigo-200 hover:bg-indigo-50 cursor-pointer"
                    : "border-gray-100 bg-gray-50 cursor-default"
                }`}>
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold shrink-0">
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{lesson.title}</p>
                  {lesson.description && (
                    <p className="text-xs text-gray-400 truncate">{lesson.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {lesson.is_free && (
                    <span className="text-xs bg-green-50 text-green-600 border border-green-200 px-2 py-0.5 rounded">
                      Free Preview
                    </span>
                  )}
                  {lesson.video_url ? (
                    <span className="text-indigo-500">▶</span>
                  ) : (
                    <span className="text-gray-300 text-xs">No video</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
