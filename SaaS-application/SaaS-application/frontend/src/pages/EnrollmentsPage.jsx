import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export default function EnrollmentsPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg]         = useState("");

  const load = () => {
    apiFetch("/enrollments/me", { token })
      .then(setItems)
      .catch(e => setMsg(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const unenroll = async (courseId) => {
    if (!window.confirm("Are you sure you want to unenroll?")) return;
    try {
      await apiFetch(`/enrollments/${courseId}`, { method: "DELETE", token });
      setMsg("Unenrolled successfully.");
      load();
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">My Enrollments</h1>
      <p className="text-gray-500 text-sm mb-6">Courses you are enrolled in</p>

      {msg && <div className="mb-4 px-4 py-2 rounded text-sm bg-blue-50 text-blue-700">{msg}</div>}

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-3">✅</div>
          <p className="mb-4">You haven't enrolled in any courses yet.</p>
          <button onClick={() => navigate("/app/courses")}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-sm font-semibold">
            Browse Courses →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {items.map(e => (
            <div key={e.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition">
              {e.course.thumbnail_url ? (
                <img src={e.course.thumbnail_url} alt={e.course.title}
                  className="w-full h-36 object-cover"
                  onError={ev => { ev.target.style.display = "none"; }} />
              ) : (
                <div className="w-full h-36 bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center text-5xl">
                  🎓
                </div>
              )}
              <div className="p-4 flex flex-col flex-1">
                {e.course.category && (
                  <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-medium mb-2 self-start">
                    {e.course.category}
                  </span>
                )}
                <h2 className="font-semibold text-gray-800 leading-tight">{e.course.title}</h2>
                <p className="text-sm text-gray-500 mt-1 flex-1 line-clamp-2">{e.course.description || "No description"}</p>
                <p className="text-xs text-gray-400 mt-2">
                  Enrolled: {new Date(e.enrolled_at).toLocaleDateString()}
                </p>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => navigate(`/app/courses/${e.course_id}`)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-4 py-1.5 rounded-lg font-semibold transition">
                    Open Course →
                  </button>
                  <button onClick={() => unenroll(e.course_id)}
                    className="text-xs text-red-400 hover:text-red-600 hover:underline">
                    Unenroll
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
