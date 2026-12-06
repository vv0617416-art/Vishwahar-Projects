import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api/client";

export default function InstructorUsersPage() {
  const { token } = useAuth();
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg]         = useState("");
  const [msgType, setMsgType] = useState("error");

  const load = () => {
    apiFetch("/instructor/users", { token })
      .then(setUsers)
      .catch(e => { setMsg(e.message); setMsgType("error"); })
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const showMsg = (text, type = "info") => { setMsg(text); setMsgType(type); };

  const deactivate = async (id) => {
    if (!confirm("Deactivate this user?")) return;
    try {
      await apiFetch(`/instructor/users/${id}/deactivate`, { method: "PUT", token });
      showMsg("User deactivated.", "info");
      load();
    } catch (e) { showMsg(e.message, "error"); }
  };

  const changeRole = async (id, email, currentRole) => {
    const newRole = currentRole === "student" ? "instructor" : "student";
    if (!confirm(`Change ${email} role to ${newRole}?`)) return;
    try {
      await apiFetch(`/instructor/users/${id}/role?new_role=${newRole}`, { method: "PUT", token });
      showMsg(`✅ ${email} is now a ${newRole}.`, "success");
      load();
    } catch (e) { showMsg(e.message, "error"); }
  };

  const msgColors = {
    success: "bg-green-50 text-green-700 border border-green-200",
    error: "bg-red-50 text-red-700 border border-red-200",
    info: "bg-blue-50 text-blue-700 border border-blue-200",
  };

  const roleBadge = (role) => {
    if (role === "instructor") return "bg-emerald-100 text-emerald-700";
    return "bg-slate-100 text-slate-600";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">All Users</h1>
        <p className="text-gray-500 text-sm mt-1">{users.length} registered users (students & instructors)</p>
      </div>

      {msg && (
        <div className={`px-4 py-2.5 rounded-lg text-sm ${msgColors[msgType]}`}>{msg}</div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
            <tr>
              <th className="px-4 py-3 text-left">ID</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Role</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Joined</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-t border-gray-100 hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-400">#{u.id}</td>
                <td className="px-4 py-3 font-medium">{u.email}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded font-bold ${roleBadge(u.role)}`}>
                    {u.role === "instructor" ? "🧑‍🏫 INSTRUCTOR" : "🎓 STUDENT"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-semibold ${u.is_active ? "text-green-600" : "text-red-500"}`}>
                    {u.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-400">{new Date(u.created_at).toLocaleDateString()}</td>
                <td className="px-4 py-3 flex gap-3">
                  <button onClick={() => changeRole(u.id, u.email, u.role)}
                    className="text-indigo-600 hover:text-indigo-800 text-xs font-semibold">
                    🔄 {u.role === "student" ? "Make Instructor" : "Make Student"}
                  </button>
                  {u.is_active && (
                    <button onClick={() => deactivate(u.id)}
                      className="text-red-500 hover:text-red-700 text-xs font-semibold">
                      Deactivate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <div className="text-center py-12 text-gray-400">Loading...</div>}
        {!loading && users.length === 0 && (
          <div className="text-center py-12 text-gray-400">No users found.</div>
        )}
      </div>
    </div>
  );
}
