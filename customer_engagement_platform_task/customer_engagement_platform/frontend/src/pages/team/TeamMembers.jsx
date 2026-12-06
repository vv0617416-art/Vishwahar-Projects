import { useEffect, useState } from "react";
import { RefreshCw, UsersRound } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

export default function TeamMembers() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const loadMembers = async () => { setLoading(true); try { const response = await api.get("/team/members"); setMembers(response.data || []); } catch (error) { toast.error(error.response?.data?.detail || "Unable to load team members."); } finally { setLoading(false); } };
  useEffect(() => { loadMembers(); }, []);
  return <main className="space-y-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold text-cyan-700">TEAM WORKSPACE</p><h1 className="mt-1 text-3xl font-bold">Team Members</h1><p className="mt-2 text-slate-500">{user?.role === "Admin" ? "All active sales representatives." : "Representatives assigned to your team."}</p></div><button onClick={loadMembers} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-semibold"><RefreshCw size={16}/>Refresh</button></div><div className="rounded-xl border bg-white p-5"><div className="flex items-center gap-3"><div className="rounded-xl bg-cyan-50 p-3 text-cyan-700"><UsersRound size={24}/></div><div><p className="text-sm text-slate-500">Active team members</p><p className="text-2xl font-bold">{members.length}</p></div></div></div><section className="overflow-x-auto rounded-xl border bg-white"><table className="w-full min-w-[600px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Representative</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Manager ID</th><th className="px-4 py-3">Status</th></tr></thead><tbody className="divide-y">{loading ? <tr><td colSpan="4" className="p-8 text-center text-slate-500">Loading team…</td></tr> : members.length ? members.map((member) => <tr key={member.id}><td className="px-4 py-4 font-semibold">{member.full_name}</td><td className="px-4 py-4 text-slate-600">{member.email}</td><td className="px-4 py-4">{member.manager_id ?? "Unassigned"}</td><td className="px-4 py-4"><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Active</span></td></tr>) : <tr><td colSpan="4" className="p-8 text-center text-slate-500">No active representatives are assigned to this team yet.</td></tr>}</tbody></table></section></main>;
}
