import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast, getErrorMessage } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";

const EMPTY = { user_id: "", specialization: "", experience: "" };

export default function Trainers() {
  const { user } = useAuth();
  const { show } = useToast();
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const canManage = user?.role === "super_admin" || user?.role === "studio_admin";

  function load() {
    setLoading(true);
    api
      .get("/trainers/")
      .then((res) => setTrainers(res.data))
      .catch((err) => show(getErrorMessage(err), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY);
    setFile(null);
    setModalOpen(true);
  }

  function openEdit(t) {
    setEditing(t);
    setForm({
      user_id: t.user_id,
      specialization: t.specialization || "",
      experience: t.experience ?? "",
    });
    setFile(null);
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        user_id: Number(form.user_id),
        specialization: form.specialization,
        experience: Number(form.experience),
        profile_image_url: editing?.profile_image_url || null,
      };
      let trainer;
      if (editing) {
        const res = await api.put(`/trainers/${editing.id}`, payload);
        trainer = res.data;
      } else {
        const res = await api.post("/trainers/", payload);
        trainer = res.data;
      }

      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        await api.post(`/trainers/${trainer.id}/image`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      show(editing ? "Trainer updated" : "Trainer added");
      setModalOpen(false);
      load();
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(t) {
    if (!confirm("Remove this trainer?")) return;
    try {
      await api.delete(`/trainers/${t.id}`);
      show("Trainer removed");
      load();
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
          {trainers.length} trainer{trainers.length !== 1 ? "s" : ""}
        </p>
        {canManage && (
          <button className="btn btn-accent" onClick={openCreate}>
            + Add Trainer
          </button>
        )}
      </div>

      {trainers.length === 0 ? (
        <EmptyState
          title="No trainers yet"
          hint="Have the trainer register with the Trainer role first, then add their profile here using the User ID shown after registration."
          action={
            canManage && (
              <button className="btn btn-primary" onClick={openCreate}>
                + Add Trainer
              </button>
            )
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {trainers.map((t) => (
            <div key={t.id} className="card p-4 flex gap-4">
              <div className="w-16 h-16 rounded-full bg-ink-soft flex items-center justify-center overflow-hidden shrink-0">
                {t.profile_image_url ? (
                  <img src={t.profile_image_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="font-display text-2xl text-white/40">
                    U{t.user_id}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-display text-xl text-ink leading-tight">
                  {t.specialization}
                </h3>
                <p className="text-sm text-ink2">User #{t.user_id}</p>
                <p className="text-sm text-ink2 font-mono">{t.experience} yrs experience</p>
                {canManage && (
                  <div className="flex gap-2 mt-3">
                    <button className="btn btn-ghost flex-1" onClick={() => openEdit(t)}>
                      Edit
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(t)}>
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Trainer" : "Add Trainer"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editing && (
            <div>
              <label className="label">User ID</label>
              <input
                type="number"
                required
                className="input"
                placeholder="ID shown after they registered as Trainer"
                value={form.user_id}
                onChange={(e) => setForm({ ...form, user_id: e.target.value })}
              />
            </div>
          )}
          <div>
            <label className="label">Specialization</label>
            <input
              required
              className="input"
              placeholder="Strength & Conditioning"
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Experience (years)</label>
            <input
              type="number"
              min="0"
              required
              className="input"
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Profile Photo</label>
            <input
              type="file"
              accept="image/*"
              className="input"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? "Saving…" : "Save Trainer"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
