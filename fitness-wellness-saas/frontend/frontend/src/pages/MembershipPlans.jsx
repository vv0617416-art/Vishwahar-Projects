import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast, getErrorMessage } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";
import Badge from "../components/Badge.jsx";

const EMPTY = { name: "", price: "", duration_days: "", max_class_bookings: "", status: "Active" };

export default function MembershipPlans() {
  const { user } = useAuth();
  const { show } = useToast();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const canManage = user?.role === "super_admin" || user?.role === "studio_admin";

  function load() {
    setLoading(true);
    api
      .get("/memberships/plans")
      .then((res) => setPlans(res.data))
      .catch((err) => show(getErrorMessage(err), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/memberships/plans", {
        name: form.name,
        price: Number(form.price),
        duration_days: Number(form.duration_days),
        max_class_bookings: Number(form.max_class_bookings),
        status: form.status,
      });
      show("Plan created");
      setModalOpen(false);
      setForm(EMPTY);
      load();
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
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
          {plans.length} plan{plans.length !== 1 ? "s" : ""}
        </p>
        {canManage && (
          <button className="btn btn-accent" onClick={() => setModalOpen(true)}>
            + New Plan
          </button>
        )}
      </div>

      {plans.length === 0 ? (
        <EmptyState
          title="No membership plans"
          hint="Create pricing tiers members can subscribe to."
          action={
            canManage && (
              <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
                + New Plan
              </button>
            )
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {plans.map((p) => (
            <div key={p.id} className="card p-5">
              <div className="flex items-start justify-between">
                <h3 className="font-display text-2xl text-ink">{p.name}</h3>
                <Badge>{p.status}</Badge>
              </div>
              <div className="scoreboard-num text-4xl text-ink mt-2">
                ₹{p.price.toLocaleString("en-IN")}
              </div>
              <div className="text-xs text-ink2 font-mono mt-3 space-y-1">
                <div>{p.duration_days} days validity</div>
                <div>{p.max_class_bookings} class bookings included</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Membership Plan">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Plan Name</label>
            <input
              required
              className="input"
              placeholder="Gold Monthly"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Price (₹)</label>
              <input
                type="number"
                min="0"
                required
                className="input"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Duration (days)</label>
              <input
                type="number"
                min="1"
                required
                className="input"
                value={form.duration_days}
                onChange={(e) => setForm({ ...form, duration_days: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label">Max Class Bookings</label>
            <input
              type="number"
              min="0"
              required
              className="input"
              value={form.max_class_bookings}
              onChange={(e) => setForm({ ...form, max_class_bookings: e.target.value })}
            />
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
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? "Saving…" : "Create Plan"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
