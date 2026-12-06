import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast, getErrorMessage } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";
import Badge from "../components/Badge.jsx";

const EMPTY = { member_id: "", plan_id: "", start_date: "", expiry_date: "", status: "Active" };

export default function Memberships() {
  const { user } = useAuth();
  const { show } = useToast();
  const [memberships, setMemberships] = useState([]);
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const canManage = user?.role === "super_admin" || user?.role === "studio_admin";

  function load() {
    setLoading(true);
    const calls = [api.get("/memberships/")];
    if (canManage) {
      calls.push(api.get("/members/"), api.get("/memberships/plans"));
    }
    Promise.all(calls)
      .then(([m, mem, pl]) => {
        setMemberships(m.data);
        if (mem) setMembers(mem.data);
        if (pl) setPlans(pl.data);
      })
      .catch((err) => show(getErrorMessage(err), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/memberships/", {
        member_id: Number(form.member_id),
        plan_id: Number(form.plan_id),
        start_date: form.start_date,
        expiry_date: form.expiry_date,
        status: form.status,
      });
      show("Membership created");
      setModalOpen(false);
      setForm(EMPTY);
      load();
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  function planName(id) {
    return plans.find((p) => p.id === id)?.name || `Plan #${id}`;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink2">
          {memberships.length} membership{memberships.length !== 1 ? "s" : ""}
        </p>
        {canManage && (
          <button className="btn btn-accent" onClick={() => setModalOpen(true)}>
            + Assign Membership
          </button>
        )}
      </div>

      {memberships.length === 0 ? (
        <EmptyState
          title="No memberships yet"
          hint={canManage ? "Assign a plan to a member to activate their access." : "You don't have an active membership yet."}
          action={
            canManage && (
              <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
                + Assign Membership
              </button>
            )
          }
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-ink2 text-[0.65rem] uppercase tracking-widest font-mono">
                <th className="p-4">Member</th>
                <th className="p-4">Plan</th>
                <th className="p-4">Start</th>
                <th className="p-4">Expiry</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {memberships.map((m) => (
                <tr key={m.id} className="border-b border-line last:border-0">
                  <td className="p-4 font-semibold text-ink">Member #{m.member_id}</td>
                  <td className="p-4 text-ink2">{canManage ? planName(m.plan_id) : `Plan #${m.plan_id}`}</td>
                  <td className="p-4 text-ink2 font-mono">{m.start_date}</td>
                  <td className="p-4 text-ink2 font-mono">{m.expiry_date}</td>
                  <td className="p-4">
                    <Badge>{m.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Assign Membership">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Member</label>
            <select
              required
              className="input"
              value={form.member_id}
              onChange={(e) => setForm({ ...form, member_id: e.target.value })}
            >
              <option value="">Select member</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  Member #{m.id} (user {m.user_id})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Plan</label>
            <select
              required
              className="input"
              value={form.plan_id}
              onChange={(e) => setForm({ ...form, plan_id: e.target.value })}
            >
              <option value="">Select plan</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — ₹{p.price}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start Date</label>
              <input
                type="date"
                required
                className="input"
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Expiry Date</label>
              <input
                type="date"
                required
                className="input"
                value={form.expiry_date}
                onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label">Status</label>
            <select
              className="input"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option>Active</option>
              <option>Inactive</option>
              <option>Expired</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? "Saving…" : "Assign"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
