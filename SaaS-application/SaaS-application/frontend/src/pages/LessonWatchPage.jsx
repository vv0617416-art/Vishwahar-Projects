import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

// Convert YouTube/Vimeo URL to embed URL
function toEmbedUrl(url) {
  if (!url) return null;

  // YouTube
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`;

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;

  // Already an embed or direct video URL
  return url;
}

export default function LessonWatchPage() {
  const { courseId, lessonId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [lesson, setLesson]   = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg]         = useState("");

  useEffect(() => {
    apiFetch(`/lessons/course/${courseId}`, { token })
      .then(data => {
        setLessons(data);
        const found = data.find(l => l.id === Number(lessonId));
        if (found) setLesson(found);
        else setMsg("Lesson not found or not accessible.");
      })
      .catch(e => setMsg(e.message))
      .finally(() => setLoading(false));
  }, [courseId, lessonId]);

  const currentIndex = lessons.findIndex(l => l.id === Number(lessonId));
  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null;

  const embedUrl = lesson ? toEmbedUrl(lesson.video_url) : null;

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="space-y-4 max-w-5xl">
      {/* Back */}
      <button onClick={() => navigate(`/app/courses/${courseId}`)}
        className="text-sm text-indigo-600 hover:underline flex items-center gap-1">
        ← Back to Course
      </button>

      {msg && (
        <div className="px-4 py-2.5 rounded-lg text-sm bg-red-50 text-red-700 border border-red-200">
          {msg}
        </div>
      )}

      {lesson && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Video Player */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-black rounded-xl overflow-hidden aspect-video">
              {embedUrl ? (
                embedUrl.match(/\.(mp4|webm|ogg)$/i) ? (
                  // Direct video file
                  <video controls className="w-full h-full" src={embedUrl}>
                    Your browser does not support video.
                  </video>
                ) : (
                  // Embed iframe (YouTube / Vimeo)
                  <iframe
                    src={embedUrl}
                    title={lesson.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                  <div className="text-5xl mb-3">🎬</div>
                  <p className="text-sm">No video URL for this lesson</p>
                </div>
              )}
            </div>

            {/* Lesson Info */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs text-gray-400">Lesson {currentIndex + 1} of {lessons.length}</span>
                {lesson.is_free && (
                  <span className="text-xs bg-green-50 text-green-600 border border-green-200 px-2 py-0.5 rounded">
                    Free Preview
                  </span>
                )}
              </div>
              <h1 className="text-xl font-bold text-gray-800">{lesson.title}</h1>
              {lesson.description && (
                <p className="text-gray-500 text-sm mt-2">{lesson.description}</p>
              )}
            </div>

            {/* Navigation */}
            <div className="flex gap-3 justify-between">
              <button
                onClick={() => prevLesson && navigate(`/app/courses/${courseId}/lessons/${prevLesson.id}`)}
                disabled={!prevLesson}
                className="flex-1 py-2 px-4 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition">
                ← {prevLesson ? prevLesson.title : "Previous"}
              </button>
              <button
                onClick={() => nextLesson && navigate(`/app/courses/${courseId}/lessons/${nextLesson.id}`)}
                disabled={!nextLesson}
                className="flex-1 py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed transition">
                {nextLesson ? nextLesson.title : "Course Complete"} →
              </button>
            </div>
          </div>

          {/* Sidebar: Lesson List */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <h2 className="font-semibold text-gray-700 text-sm mb-3">📋 Course Lessons</h2>
            <div className="space-y-1 max-h-[500px] overflow-y-auto pr-1">
              {lessons.map((l, idx) => (
                <button
                  key={l.id}
                  onClick={() => navigate(`/app/courses/${courseId}/lessons/${l.id}`)}
                  className={`w-full text-left flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                    l.id === Number(lessonId)
                      ? "bg-indigo-50 text-indigo-700 font-semibold"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}>
                  <span className="w-6 h-6 rounded-full bg-gray-100 text-xs flex items-center justify-center font-bold shrink-0">
                    {idx + 1}
                  </span>
                  <span className="truncate flex-1">{l.title}</span>
                  {l.video_url && <span className="text-indigo-400 shrink-0">▶</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
