import { useEffect, useState } from "react";
import { RefreshCw, ShieldCheck, Users } from "lucide-react";
import { toast } from "react-toastify";
import api from "../../api/axios";

const roles = ["Admin", "Sales Manager", "Sales Representative"];
const initialEdits = (user) => ({ role: user.role, manager_id: user.manager_id ?? "", is_active: user.is_active });

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [edits, setEdits] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const [usersResponse] = await Promise.all([api.get("/admin/users/")]);
      const list = usersResponse.data || [];
      setUsers(list);
      setEdits(Object.fromEntries(list.map((user) => [user.id, initialEdits(user)])));
    } catch (error) {
      toast.error(error.response?.data?.detail || "Unable to load users.");
    } finally { setLoading(false); }
  };

  useEffect(() => { loadUsers(); }, []);
  const updateField = (id, field, value) => setEdits((current) => ({ ...current, [id]: { ...current[id], [field]: value } }));

  const saveUser = async (id) => {
    setSavingId(id);
    try {
      const edit = edits[id];
      const payload = { role: edit.role, is_active: edit.is_active, manager_id: edit.role === "Sales Representative" && edit.manager_id !== "" ? Number(edit.manager_id) : null };
      const response = await api.patch(`/admin/users/${id}`, payload);
      setUsers((current) => current.map((user) => user.id === id ? response.data : user));
      setEdits((current) => ({ ...current, [id]: initialEdits(response.data) }));
      toast.success("User updated successfully.");
      await loadUsers();
    } catch (error) { toast.error(error.response?.data?.detail || "Unable to update user."); }
    finally { setSavingId(null); }
  };

  const managers = users.filter((user) => user.role === "Sales Manager" && user.is_active);
  return <main className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-semibold text-cyan-700">ACCESS CONTROL</p><h1 className="mt-1 text-3xl font-bold text-slate-900">User Management</h1><p className="mt-2 text-slate-500">Manage roles, account status, and representative-to-manager assignments.</p></div><button onClick={loadUsers} className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-semibold"><RefreshCw size={16}/>Refresh</button></div>
    <div className="grid gap-4 sm:grid-cols-3"><div className="rounded-xl border bg-white p-4"><Users className="text-cyan-700"/><p className="mt-3 text-sm text-slate-500">Total users</p><p className="text-2xl font-bold">{users.length}</p></div><div className="rounded-xl border bg-white p-4"><ShieldCheck className="text-cyan-700"/><p className="mt-3 text-sm text-slate-500">Active users</p><p className="text-2xl font-bold">{users.filter((u) => u.is_active).length}</p></div><div className="rounded-xl border bg-white p-4"><Users className="text-cyan-700"/><p className="mt-3 text-sm text-slate-500">Sales managers</p><p className="text-2xl font-bold">{managers.length}</p></div></div>
    <section className="overflow-x-auto rounded-xl border bg-white shadow-sm"><table className="min-w-[980px] w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Manager assignment</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{loading ? <tr><td colSpan="5" className="p-8 text-center text-slate-500">Loading users…</td></tr> : users.map((user) => { const edit = edits[user.id] || initialEdits(user); return <tr key={user.id}><td className="px-4 py-4"><p className="font-semibold text-slate-900">{user.full_name}</p><p className="mt-1 text-slate-500">{user.email}</p><p className="mt-1 text-xs text-slate-400">ID: {user.id}</p></td><td className="px-4 py-4"><select value={edit.role} onChange={(e) => updateField(user.id,"role",e.target.value)} className="rounded-lg border px-3 py-2">{roles.map((role) => <option key={role}>{role}</option>)}</select></td><td className="px-4 py-4">{edit.role === "Sales Representative" ? <select value={edit.manager_id} onChange={(e) => updateField(user.id,"manager_id",e.target.value)} className="min-w-48 rounded-lg border px-3 py-2"><option value="">Unassigned</option>{managers.filter((m) => m.id !== user.id).map((manager) => <option key={manager.id} value={manager.id}>{manager.full_name}</option>)}</select> : <span className="text-slate-400">Not applicable</span>}</td><td className="px-4 py-4"><label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(edit.is_active)} onChange={(e) => updateField(user.id,"is_active",e.target.checked)} />{edit.is_active ? "Active" : "Inactive"}</label></td><td className="px-4 py-4"><button disabled={savingId === user.id} onClick={() => saveUser(user.id)} className="rounded-lg bg-cyan-700 px-4 py-2 font-semibold text-white disabled:opacity-50">{savingId === user.id ? "Saving…" : "Save"}</button></td></tr>; })}</tbody></table></section>
  </main>;
}
