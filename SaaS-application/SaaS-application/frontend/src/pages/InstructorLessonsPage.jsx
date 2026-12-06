import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export default function InstructorLessonsPage() {
  const { courseId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse]       = useState(null);
  const [lessons, setLessons]     = useState([]);
  const [students, setStudents]   = useState([]);
  const [tab, setTab]             = useState("lessons"); // "lessons" | "students"
  const [msg, setMsg]             = useState("");
  const [msgType, setMsgType]     = useState("info");
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState({
    title: "", description: "", video_url: "", order: 0, is_free: false
  });

  const showMsg = (text, type = "info") => { setMsg(text); setMsgType(type); };

  const loadLessons = () =>
    apiFetch(`/lessons/course/${courseId}`, { token })
      .then(setLessons)
      .catch(e => showMsg(e.message, "error"));

  const loadStudents = () =>
    apiFetch(`/lessons/course/${courseId}/students`, { token })
      .then(setStudents)
      .catch(e => showMsg(e.message, "error"));

  useEffect(() => {
    apiFetch(`/courses/${courseId}`, { token })
      .then(setCourse)
      .catch(e => showMsg(e.message, "error"));
    loadLessons();
  }, [courseId]);

  useEffect(() => {
    if (tab === "students") loadStudents();
  }, [tab]);

  const resetForm = () => {
    setForm({ title: "", description: "", video_url: "", order: 0, is_free: false });
    setEditing(null);
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await apiFetch(`/lessons/${editing}`, { method: "PUT", token, body: form });
        showMsg("✅ Lesson updated!", "success");
      } else {
        await apiFetch(`/lessons/course/${courseId}`, { method: "POST", token, body: form });
        showMsg("✅ Lesson added!", "success");
      }
      resetForm();
      loadLessons();
    } catch (err) {
      showMsg(err.message, "error");
    }
  };

  const startEdit = (lesson) => {
    setEditing(lesson.id);
    setForm({
      title: lesson.title,
      description: lesson.description || "",
      video_url: lesson.video_url || "",
      order: lesson.order,
      is_free: lesson.is_free,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const del = async (id) => {
    if (!window.confirm("Delete this lesson?")) return;
    try {
      await apiFetch(`/lessons/${id}`, { method: "DELETE", token });
      showMsg("Lesson deleted.", "info");
      loadLessons();
    } catch (err) {
      showMsg(err.message, "error");
    }
  };

  const msgColors = {
    success: "bg-green-50 text-green-700 border border-green-200",
    error: "bg-red-50 text-red-700 border border-red-200",
    info: "bg-indigo-50 text-indigo-700 border border-indigo-200",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <button onClick={() => navigate("/instructor/courses")}
            className="text-sm text-indigo-600 hover:underline flex items-center gap-1 mb-1">
            ← Back to Courses
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            {course ? course.title : "Loading..."} — Lessons
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {lessons.length} lesson{lessons.length !== 1 ? "s" : ""} · {students.length > 0 ? `${students.length} students enrolled` : ""}
          </p>
        </div>
      </div>

      {msg && (
        <div className={`px-4 py-2.5 rounded-lg text-sm ${msgColors[msgType]}`}>{msg}</div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {["lessons", "students"].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition capitalize ${
              tab === t ? "bg-white shadow-sm text-gray-800" : "text-gray-500 hover:text-gray-700"
            }`}>
            {t === "lessons" ? `📋 Lessons (${lessons.length})` : `👥 Enrolled Students`}
          </button>
        ))}
      </div>

      {/* LESSONS TAB */}
      {tab === "lessons" && (
        <div className="space-y-6">
          {/* Form */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-800 mb-4">
              {editing ? "✏️ Edit Lesson" : "➕ Add New Lesson"}
            </h2>
            <form onSubmit={save} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    Lesson Title *
                  </label>
                  <input
                    type="text" placeholder="e.g. Introduction to React"
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                    Order (position)
                  </label>
                  <input
                    type="number" min="0"
                    value={form.order}
                    onChange={e => setForm({ ...form, order: Number(e.target.value) })}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  Description
                </label>
                <textarea
                  placeholder="What will students learn in this lesson?"
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 h-20 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  Video URL
                </label>
                <input
                  type="url" placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                  value={form.video_url}
                  onChange={e => setForm({ ...form, video_url: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <p className="text-xs text-gray-400 mt-1">Supports YouTube, Vimeo, or direct video URLs</p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox" id="is_free"
                  checked={form.is_free}
                  onChange={e => setForm({ ...form, is_free: e.target.checked })}
                  className="w-4 h-4 accent-indigo-600"
                />
                <label htmlFor="is_free" className="text-sm text-gray-700">
                  Free Preview <span className="text-gray-400 text-xs">(visible to non-enrolled students)</span>
                </label>
              </div>

              <div className="flex gap-3">
                <button type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-semibold transition">
                  {editing ? "Update Lesson" : "Add Lesson"}
                </button>
                {editing && (
                  <button type="button" onClick={resetForm}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2 rounded-lg text-sm font-semibold transition">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Lessons List */}
          <div className="space-y-2">
            {lessons.length === 0 ? (
              <div className="text-center py-16 text-gray-400 bg-white rounded-xl border border-gray-100">
                <div className="text-4xl mb-3">📭</div>
                <p>No lessons yet. Add your first lesson above.</p>
              </div>
            ) : (
              lessons.map((lesson, idx) => (
                <div key={lesson.id}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-4 hover:shadow-md transition">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold shrink-0">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-gray-800 text-sm">{lesson.title}</p>
                      {lesson.is_free && (
                        <span className="text-xs bg-green-50 text-green-600 border border-green-200 px-2 py-0.5 rounded">
                          Free Preview
                        </span>
                      )}
                    </div>
                    {lesson.description && (
                      <p className="text-xs text-gray-400 truncate mt-0.5">{lesson.description}</p>
                    )}
                    {lesson.video_url && (
                      <p className="text-xs text-indigo-400 truncate mt-0.5">▶ {lesson.video_url}</p>
                    )}
                  </div>
                  <div className="flex gap-3 shrink-0">
                    <button onClick={() => startEdit(lesson)}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold">
                      ✏️ Edit
                    </button>
                    <button onClick={() => del(lesson.id)}
                      className="text-xs text-red-500 hover:text-red-700 font-semibold">
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* STUDENTS TAB */}
      {tab === "students" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">
              👥 Enrolled Students ({students.length})
            </h2>
          </div>
          {students.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-4xl mb-3">👥</div>
              <p>No students enrolled yet.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                <tr>
                  <th className="px-6 py-3 text-left">#</th>
                  <th className="px-6 py-3 text-left">Email</th>
                  <th className="px-6 py-3 text-left">Role</th>
                  <th className="px-6 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.map((s, idx) => (
                  <tr key={s.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-3 text-gray-400">{idx + 1}</td>
                    <td className="px-6 py-3 font-medium text-gray-700">{s.email}</td>
                    <td className="px-6 py-3">
                      <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-medium capitalize">
                        {s.role}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                        s.is_active
                          ? "bg-green-50 text-green-600"
                          : "bg-red-50 text-red-500"
                      }`}>
                        {s.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
