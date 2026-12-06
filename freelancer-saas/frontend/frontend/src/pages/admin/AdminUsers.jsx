import { useEffect, useState } from "react";
import api from "../../api/axios";
import Loader from "../../components/Loader";

export default function AdminUsers() {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    api.get("/admin/users").then((res) => setUsers(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load users"));
  };
  useEffect(load, []);

  const toggle = async (u) => {
    const action = u.is_active ? "suspend" : "activate";
    await api.put(`/admin/users/${u.id}/${action}`);
    load();
  };

  if (error) return <div className="text-red-600 text-sm">{error}</div>;
  if (!users) return <Loader />;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">All Users</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500 border-b border-slate-100">
              <th className="py-2">ID</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-50">
                <td className="py-2">{u.id}</td>
                <td>{u.full_name}</td>
                <td>{u.email}</td>
                <td className="capitalize">{u.role}</td>
                <td>
                  <span className={`badge ${u.is_active ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                    {u.is_active ? "Active" : "Suspended"}
                  </span>
                </td>
                <td>
                  <button className="btn-secondary !py-1 !px-2 text-xs" onClick={() => toggle(u)}>
                    {u.is_active ? "Suspend" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
