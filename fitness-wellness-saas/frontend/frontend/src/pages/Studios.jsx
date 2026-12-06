import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast, getErrorMessage } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  address: "",
  subscription_plan: "",
  image_url: "",
};

export default function Studios() {
  const { user } = useAuth();
  const { show } = useToast();
  const [studios, setStudios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    api
      .get("/studios/")
      .then((res) => setStudios(res.data))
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

  function openEdit(studio) {
    setEditing(studio);
    setForm({
      name: studio.name || "",
      email: studio.email || "",
      phone: studio.phone || "",
      address: studio.address || "",
      subscription_plan: studio.subscription_plan || "",
      image_url: studio.image_url || "",
    });
    setFile(null);
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      let studio;
      if (editing) {
        const res = await api.put(`/studios/${editing.id}`, form);
        studio = res.data;
      } else {
        const res = await api.post("/studios/", form);
        studio = res.data;
      }

      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        await api.post(`/studios/${studio.id}/image`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      show(editing ? "Studio updated" : "Studio created");
      setModalOpen(false);
      load();
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(studio) {
    if (!confirm(`Delete studio "${studio.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/studios/${studio.id}`);
      show("Studio deleted");
      load();
    } catch (err) {
      show(getErrorMessage(err), "error");
    }
  }

  const canCreate = user?.role === "super_admin";
  const canDelete = user?.role === "super_admin";
  const canEdit = user?.role === "super_admin" || user?.role === "studio_admin";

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
          {studios.length} studio{studios.length !== 1 ? "s" : ""}
        </p>
        {canCreate && (
          <button className="btn btn-accent" onClick={openCreate}>
            + New Studio
          </button>
        )}
      </div>

      {studios.length === 0 ? (
        <EmptyState
          title="No studios yet"
          hint="Create the first studio location to get started."
          action={
            canCreate && (
              <button className="btn btn-primary" onClick={openCreate}>
                + New Studio
              </button>
            )
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {studios.map((s) => (
            <div key={s.id} className="card overflow-hidden">
              <div className="h-28 bg-ink-soft flex items-center justify-center overflow-hidden">
                {s.image_url ? (
                  <img src={s.image_url} alt={s.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-display text-3xl text-white/30">{s.name?.[0]}</span>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-xl text-ink leading-tight">{s.name}</h3>
                  {s.subscription_plan && (
                    <span className="badge bg-[#FCF1D6] text-chalk-dark border-chalk shrink-0">
                      {s.subscription_plan}
                    </span>
                  )}
                </div>
                <p className="text-sm text-ink2 mt-1">{s.email}</p>
                {s.phone && <p className="text-sm text-ink2">{s.phone}</p>}
                {s.address && <p className="text-xs text-ink2 mt-1">{s.address}</p>}

                {canEdit && (
                  <div className="flex gap-2 mt-4">
                    <button className="btn btn-ghost flex-1" onClick={() => openEdit(s)}>
                      Edit
                    </button>
                    {canDelete && (
                      <button className="btn btn-danger" onClick={() => handleDelete(s)}>
                        Delete
                      </button>
                    )}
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
        title={editing ? "Edit Studio" : "New Studio"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input
              required
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              required
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Phone</label>
              <input
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Subscription Plan</label>
              <input
                className="input"
                placeholder="Basic / Pro / Elite"
                value={form.subscription_plan}
                onChange={(e) => setForm({ ...form, subscription_plan: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label">Address</label>
            <input
              className="input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Studio Image</label>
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
              {saving ? "Saving…" : "Save Studio"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
