import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast, getErrorMessage } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";

const EMPTY = { member_id: "", title: "", description: "" };

export default function Workouts() {
  const { user } = useAuth();
  const { show } = useToast();
  const [workouts, setWorkouts] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploadingFor, setUploadingFor] = useState(null);

  const canCreate = user?.role === "trainer";
  const canUpload = ["trainer", "studio_admin", "super_admin"].includes(user?.role);

  function load() {
    setLoading(true);
    const calls = [api.get("/workouts/")];
    if (canCreate) calls.push(api.get("/members/"));
    Promise.all(calls)
      .then(([w, m]) => {
        setWorkouts(w.data);
        if (m) setMembers(m.data);
      })
      .catch((err) => show(getErrorMessage(err), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/workouts/", {
        member_id: Number(form.member_id),
        title: form.title,
        description: form.description || null,
      });
      show("Workout plan created");
      setModalOpen(false);
      setForm(EMPTY);
      load();
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpload(workoutId, file) {
    if (!file) return;
    setUploadingFor(workoutId);
    try {
      const fd = new FormData();
      fd.append("file", file);
      await api.post(`/workouts/${workoutId}/document`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      show("Document uploaded");
      load();
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setUploadingFor(null);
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
          {workouts.length} workout plan{workouts.length !== 1 ? "s" : ""}
        </p>
        {canCreate && (
          <button className="btn btn-accent" onClick={() => setModalOpen(true)}>
            + New Workout Plan
          </button>
        )}
      </div>

      {workouts.length === 0 ? (
        <EmptyState
          title="No workout plans"
          hint={canCreate ? "Create a personalized plan for a member." : "Your trainer's workout plans will appear here."}
          action={
            canCreate && (
              <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
                + New Workout Plan
              </button>
            )
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {workouts.map((w) => (
            <div key={w.id} className="card p-5">
              <h3 className="font-display text-2xl text-ink leading-tight">{w.title}</h3>
              {w.description && <p className="text-sm text-ink2 mt-1">{w.description}</p>}
              <div className="text-xs font-mono text-ink2 mt-3 space-y-1">
                <div>Trainer #{w.trainer_id}</div>
                <div>Member #{w.member_id}</div>
              </div>

              <div className="mt-4 pt-4 border-t border-line flex items-center justify-between gap-3">
                {w.document_url ? (
                  <a
                    href={w.document_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-ghost flex-1 text-center"
                  >
                    View Document
                  </a>
                ) : (
                  <span className="text-xs text-ink2">No document attached</span>
                )}
                {canUpload && (
                  <label className="btn btn-accent cursor-pointer">
                    {uploadingFor === w.id ? "Uploading…" : "Upload"}
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => handleUpload(w.id, e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Workout Plan">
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
            <label className="label">Title</label>
            <input
              required
              className="input"
              placeholder="8-Week Strength Block"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              className="input"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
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
