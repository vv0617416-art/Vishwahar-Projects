import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

const CATEGORIES = ["All", "Web Development", "Mobile Development", "Data Science", "Design", "Marketing", "Business", "DevOps", "AI & ML", "Other"];

export default function CoursesPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [enrolledIds, setEnrolledIds] = useState(new Set());

  useEffect(() => {
    Promise.all([
      apiFetch("/courses/", { token }),
      apiFetch("/enrollments/me", { token }).catch(() => []),
    ]).then(([courseList, myEnrollments]) => {
      setCourses(courseList);
      setEnrolledIds(new Set(myEnrollments.map(e => e.course_id)));
    }).catch(e => setMsg(e.message))
      .finally(() => setLoading(false));
  }, []);

  const enroll = async (id) => {
    setMsg("");
    try {
      await apiFetch(`/enrollments/${id}`, { method: "POST", token });
      setMsg("✅ Enrolled successfully!");
      setEnrolledIds(prev => new Set([...prev, id]));
    } catch (e) {
      setMsg(`❌ ${e.message}`);
    }
  };

  const filtered = courses.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
      (c.description || "").toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === "All" || c.category === category;
    return matchSearch && matchCategory;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Available Courses</h1>
        <p className="text-gray-500 text-sm mt-1">Browse and enroll in courses</p>
      </div>

      {msg && (
        <div className={`px-4 py-2.5 rounded-lg text-sm ${
          msg.startsWith("✅") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"
        }`}>{msg}</div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text" placeholder="🔍 Search courses..."
          value={search} onChange={e => setSearch(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <select
          value={category} onChange={e => setCategory(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          {CATEGORIES.map(cat => <option key={cat}>{cat}</option>)}
        </select>
      </div>

      {/* Results count */}
      {!loading && (
        <p className="text-xs text-gray-400">
          Showing {filtered.length} of {courses.length} courses
        </p>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-3">📚</div>
          <p>{search || category !== "All" ? "No courses match your filters." : "No courses available yet."}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(c => {
            const isEnrolled = enrolledIds.has(c.id);
            return (
              <div key={c.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition">
                {c.thumbnail_url ? (
                  <img src={c.thumbnail_url} alt={c.title}
                    className="w-full h-40 object-cover"
                    onError={e => { e.target.style.display = 'none'; }} />
                ) : (
                  <div className="w-full h-40 bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center text-5xl">
                    🎓
                  </div>
                )}
                <div className="p-4 flex flex-col flex-1">
                  {c.category && (
                    <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-medium mb-2 self-start">
                      {c.category}
                    </span>
                  )}
                  <h2 className="font-semibold text-gray-800 mb-1 leading-tight">{c.title}</h2>
                  <p className="text-sm text-gray-500 flex-1 line-clamp-2">{c.description || "No description"}</p>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className={`font-bold ${c.price > 0 ? "text-indigo-600" : "text-green-600"}`}>
                      {c.price > 0 ? `₹${c.price}` : "Free"}
                    </span>
                    <div className="flex items-center gap-2">
                      <button onClick={() => navigate(`/app/courses/${c.id}`)}
                        className="text-xs text-gray-500 hover:text-indigo-600 border border-gray-200 px-3 py-1.5 rounded-lg transition">
                        Details
                      </button>
                      {isEnrolled ? (
                        <button onClick={() => navigate(`/app/courses/${c.id}`)}
                          className="text-xs bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded-lg font-semibold">
                          ✅ Open →
                        </button>
                      ) : (
                        <button onClick={() => enroll(c.id)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-4 py-1.5 rounded-lg transition font-semibold">
                          Enroll →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
