import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast, getErrorMessage } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";

const EMPTY = { user_id: "", membership_id: "", qr_code: "" };

export default function Members() {
  const { user } = useAuth();
  const { show } = useToast();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingFor, setUploadingFor] = useState(null);

  const canManage = user?.role === "super_admin" || user?.role === "studio_admin";

  function load() {
    setLoading(true);
    api
      .get("/members/")
      .then((res) => setMembers(res.data))
      .catch((err) => show(getErrorMessage(err), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openCreate() {
    setForm(EMPTY);
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/members/", {
        user_id: Number(form.user_id),
        membership_id: form.membership_id ? Number(form.membership_id) : null,
        qr_code: form.qr_code || null,
      });
      show("Member added");
      setModalOpen(false);
      load();
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleImageUpload(memberId, chosenFile) {
    if (!chosenFile) return;
    setUploadingFor(memberId);
    try {
      const fd = new FormData();
      fd.append("file", chosenFile);
      await api.post(`/members/${memberId}/image`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      show("Photo updated");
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
          {members.length} member{members.length !== 1 ? "s" : ""}
        </p>
        {canManage && (
          <button className="btn btn-accent" onClick={openCreate}>
            + Add Member
          </button>
        )}
      </div>

      {members.length === 0 ? (
        <EmptyState
          title="No members yet"
          hint="Have the member register with the Member role first, then add their profile here using the User ID shown after registration."
          action={
            canManage && (
              <button className="btn btn-primary" onClick={openCreate}>
                + Add Member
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
                <th className="p-4">User ID</th>
                <th className="p-4">QR Code</th>
                <th className="p-4">Joined</th>
                {canManage && <th className="p-4">Photo</th>}
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id} className="border-b border-line last:border-0">
                  <td className="p-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-ink-soft overflow-hidden flex items-center justify-center shrink-0">
                      {m.profile_image_url ? (
                        <img src={m.profile_image_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white/40 text-xs font-mono">M{m.id}</span>
                      )}
                    </div>
                    <span className="font-semibold text-ink">Member #{m.id}</span>
                  </td>
                  <td className="p-4 text-ink2 font-mono">{m.user_id}</td>
                  <td className="p-4 text-ink2 font-mono">{m.qr_code || "—"}</td>
                  <td className="p-4 text-ink2 font-mono">
                    {m.joined_at ? new Date(m.joined_at).toLocaleDateString() : "—"}
                  </td>
                  {canManage && (
                    <td className="p-4">
                      <label className="btn btn-ghost text-xs cursor-pointer">
                        {uploadingFor === m.id ? "Uploading…" : "Upload"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(m.id, e.target.files?.[0])}
                        />
                      </label>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Member">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">User ID</label>
            <input
              type="number"
              required
              className="input"
              placeholder="ID shown after they registered as Member"
              value={form.user_id}
              onChange={(e) => setForm({ ...form, user_id: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Membership ID (optional)</label>
            <input
              type="number"
              className="input"
              value={form.membership_id}
              onChange={(e) => setForm({ ...form, membership_id: e.target.value })}
            />
          </div>
          <div>
            <label className="label">QR Code (optional)</label>
            <input
              className="input"
              placeholder="member:<id>"
              value={form.qr_code}
              onChange={(e) => setForm({ ...form, qr_code: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? "Saving…" : "Save Member"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
