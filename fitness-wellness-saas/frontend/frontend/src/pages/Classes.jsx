import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast, getErrorMessage } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";
import Badge from "../components/Badge.jsx";

const EMPTY = {
  trainer_id: "",
  class_name: "",
  description: "",
  capacity: "",
  start_time: "",
  end_time: "",
  status: "Active",
};

function toLocalInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function Classes() {
  const { user } = useAuth();
  const { show } = useToast();
  const [classes, setClasses] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const canManage = user?.role === "super_admin" || user?.role === "studio_admin";
  const canBook = user?.role === "member";

  function load() {
    setLoading(true);
    const calls = [api.get("/classes/")];
    if (canManage) calls.push(api.get("/trainers/"));
    Promise.all(calls)
      .then(([c, t]) => {
        setClasses(c.data);
        if (t) setTrainers(t.data);
      })
      .catch((err) => show(getErrorMessage(err), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setModalOpen(true);
  }

  function openEdit(c) {
    setEditing(c);
    setForm({
      trainer_id: c.trainer_id,
      class_name: c.class_name,
      description: c.description || "",
      capacity: c.capacity,
      start_time: toLocalInput(c.start_time),
      end_time: toLocalInput(c.end_time),
      status: c.status,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        trainer_id: Number(form.trainer_id),
        class_name: form.class_name,
        description: form.description || null,
        capacity: Number(form.capacity),
        start_time: new Date(form.start_time).toISOString(),
        end_time: new Date(form.end_time).toISOString(),
        status: form.status,
      };
      if (editing) {
        await api.put(`/classes/${editing.id}`, payload);
        show("Class updated");
      } else {
        await api.post("/classes/", payload);
        show("Class created");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(c) {
    if (!confirm(`Delete class "${c.class_name}"?`)) return;
    try {
      await api.delete(`/classes/${c.id}`);
      show("Class deleted");
      load();
    } catch (err) {
      show(getErrorMessage(err), "error");
    }
  }

  async function handleBook(c) {
    try {
      await api.post("/bookings/", { class_id: c.id });
      show("Class booked. Check your email for confirmation.");
    } catch (err) {
      show(getErrorMessage(err), "error");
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
          {classes.length} class{classes.length !== 1 ? "es" : ""}
        </p>
        {canManage && (
          <button className="btn btn-accent" onClick={openCreate}>
            + New Class
          </button>
        )}
      </div>

      {classes.length === 0 ? (
        <EmptyState
          title="No classes scheduled"
          hint={canManage ? "Schedule a class and assign a trainer." : "Check back once your studio schedules classes."}
          action={
            canManage && (
              <button className="btn btn-primary" onClick={openCreate}>
                + New Class
              </button>
            )
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {classes.map((c) => (
            <div key={c.id} className="card p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-2xl text-ink leading-tight">{c.class_name}</h3>
                <Badge>{c.status}</Badge>
              </div>
              {c.description && <p className="text-sm text-ink2 mt-1">{c.description}</p>}
              <div className="text-xs font-mono text-ink2 mt-3 space-y-1">
                <div>Trainer #{c.trainer_id}</div>
                <div>Capacity: {c.capacity}</div>
                <div>{new Date(c.start_time).toLocaleString()}</div>
                <div>→ {new Date(c.end_time).toLocaleString()}</div>
              </div>

              <div className="flex gap-2 mt-4 pt-4 border-t border-line">
                {canManage && (
                  <>
                    <button className="btn btn-ghost flex-1" onClick={() => openEdit(c)}>
                      Edit
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(c)}>
                      Delete
                    </button>
                  </>
                )}
                {canBook && (
                  <button className="btn btn-accent flex-1" onClick={() => handleBook(c)}>
                    Book Class
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Class" : "New Class"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Class Name</label>
            <input
              required
              className="input"
              value={form.class_name}
              onChange={(e) => setForm({ ...form, class_name: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Description</label>
            <input
              className="input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Trainer</label>
            <select
              required
              className="input"
              value={form.trainer_id}
              onChange={(e) => setForm({ ...form, trainer_id: e.target.value })}
            >
              <option value="">Select trainer</option>
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  #{t.id} — {t.specialization}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Capacity</label>
              <input
                type="number"
                min="1"
                required
                className="input"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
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
                <option>Cancelled</option>
                <option>Completed</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Start Time</label>
              <input
                type="datetime-local"
                required
                className="input"
                value={form.start_time}
                onChange={(e) => setForm({ ...form, start_time: e.target.value })}
              />
            </div>
            <div>
              <label className="label">End Time</label>
              <input
                type="datetime-local"
                required
                className="input"
                value={form.end_time}
                onChange={(e) => setForm({ ...form, end_time: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? "Saving…" : "Save Class"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
