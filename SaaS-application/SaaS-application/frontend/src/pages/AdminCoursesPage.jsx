import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

const CATEGORIES = ["Web Development", "Mobile Development", "Data Science", "Design", "Marketing", "Business", "DevOps", "AI & ML", "Other"];

export default function AdminCoursesPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", price: 0, thumbnail_url: "", category: "" });
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState("info");
  const [search, setSearch] = useState("");

  const loadCourses = async () => {
    try {
      const data = await apiFetch("/courses/", { token });
      setCourses(data);
    } catch (err) {
      showMsg(err.message, "error");
    }
  };

  useEffect(() => { loadCourses(); }, []);

  const showMsg = (text, type = "info") => { setMsg(text); setMsgType(type); };

  const save = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await apiFetch(`/courses/${editing}`, { method: "PUT", token, body: form });
        showMsg("✅ Course updated successfully!", "success");
      } else {
        await apiFetch("/courses/", { method: "POST", token, body: form });
        showMsg("✅ Course created successfully!", "success");
      }
      setForm({ title: "", description: "", price: 0, thumbnail_url: "", category: "" });
      setEditing(null);
      loadCourses();
    } catch (err) {
      showMsg(err.message, "error");
    }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this course? This action cannot be undone.")) return;
    try {
      await apiFetch(`/courses/${id}`, { method: "DELETE", token });
      showMsg("Course deleted.", "info");
      loadCourses();
    } catch (err) {
      showMsg(err.message, "error");
    }
  };

  const startEdit = (course) => {
    setEditing(course.id);
    setForm({
      title: course.title,
      description: course.description || "",
      price: course.price,
      thumbnail_url: course.thumbnail_url || "",
      category: course.category || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const filtered = courses.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    (c.category || "").toLowerCase().includes(search.toLowerCase())
  );

  const msgColors = {
    success: "bg-green-50 text-green-700 border border-green-200",
    error: "bg-red-50 text-red-700 border border-red-200",
    info: "bg-indigo-50 text-indigo-700 border border-indigo-200",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Courses</h1>
          <p className="text-gray-500 text-sm mt-1">{courses.length} courses total</p>
        </div>
      </div>

      {msg && (
        <div className={`px-4 py-2.5 rounded-lg text-sm ${msgColors[msgType]}`}>
          {msg}
        </div>
      )}

      {/* FORM */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-800 mb-4">
          {editing ? "✏️ Edit Course" : "➕ Create New Course"}
        </h2>
        <form onSubmit={save} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Course Title *</label>
              <input
                type="text" placeholder="e.g. React for Beginners"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Category</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
              >
                <option value="">Select category...</option>
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Description</label>
            <textarea
              placeholder="Describe what students will learn..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 h-24 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Price (₹)</label>
              <input
                type="number" placeholder="0 for free"
                value={form.price}
                onChange={e => setForm({ ...form, price: Number(e.target.value) })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                min="0"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Thumbnail URL</label>
              <input
                type="url" placeholder="https://example.com/image.jpg"
                value={form.thumbnail_url}
                onChange={e => setForm({ ...form, thumbnail_url: e.target.value })}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
            </div>
          </div>

          {form.thumbnail_url && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <img src={form.thumbnail_url} alt="Thumbnail preview"
                className="w-20 h-14 object-cover rounded-lg border border-gray-200"
                onError={e => e.target.style.display = 'none'} />
              <span className="text-xs text-gray-500">Thumbnail preview</span>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-semibold transition">
              {editing ? "Update Course" : "Create Course"}
            </button>
            {editing && (
              <button type="button"
                onClick={() => { setEditing(null); setForm({ title: "", description: "", price: 0, thumbnail_url: "", category: "" }); }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2 rounded-lg text-sm font-semibold transition">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* SEARCH */}
      <div className="flex items-center gap-3">
        <input
          type="text" placeholder="🔍 Search by title or category..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm flex-1 max-w-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        {search && <button onClick={() => setSearch("")} className="text-xs text-gray-400 hover:text-gray-600">Clear</button>}
      </div>

      {/* COURSES GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(course => (
          <div key={course.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
            {course.thumbnail_url ? (
              <img src={course.thumbnail_url} alt={course.title}
                className="w-full h-36 object-cover"
                onError={e => { e.target.style.display = 'none'; }} />
            ) : (
              <div className="w-full h-36 bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-4xl">
                📚
              </div>
            )}
            <div className="p-4">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="font-semibold text-gray-800 text-sm leading-tight">{course.title}</h3>
                <span className="text-sm font-bold text-indigo-600 shrink-0">
                  {course.price > 0 ? `₹${course.price}` : "Free"}
                </span>
              </div>
              {course.category && (
                <span className="inline-block text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-medium mb-2">
                  {course.category}
                </span>
              )}
              <p className="text-xs text-gray-500 line-clamp-2 mb-3">{course.description || "No description"}</p>
              <div className="flex gap-3 border-t border-gray-100 pt-3">
                <button onClick={() => navigate(`/instructor/courses/${course.id}/lessons`)}
                  className="text-xs text-green-600 hover:text-green-800 font-semibold">
                  📋 Lessons
                </button>
                <button onClick={() => startEdit(course)}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold">
                  ✏️ Edit
                </button>
                <button onClick={() => del(course.id)}
                  className="text-xs text-red-500 hover:text-red-700 font-semibold">
                  🗑️ Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-3">📭</div>
          <p>{search ? "No courses match your search." : "No courses yet. Create your first course above."}</p>
        </div>
      )}
    </div>
  );
}
