import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast, getErrorMessage } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Modal from "../components/Modal.jsx";

export default function Attendance() {
  const { user } = useAuth();
  const { show } = useToast();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState("manual");
  const [form, setForm] = useState({ member_id: "", class_id: "", check_in_method: "Manual" });
  const [qrForm, setQrForm] = useState({ qr_code: "", class_id: "" });
  const [saving, setSaving] = useState(false);

  const canMark = ["trainer", "studio_admin", "super_admin"].includes(user?.role);

  function load() {
    setLoading(true);
    api
      .get("/attendance/")
      .then((res) => setRecords(res.data))
      .catch((err) => show(getErrorMessage(err), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openModal(m) {
    setMode(m);
    setForm({ member_id: "", class_id: "", check_in_method: "Manual" });
    setQrForm({ qr_code: "", class_id: "" });
    setModalOpen(true);
  }

  async function handleManualSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/attendance/", {
        member_id: Number(form.member_id),
        class_id: Number(form.class_id),
        check_in_method: form.check_in_method,
      });
      show("Attendance marked");
      setModalOpen(false);
      load();
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleQrSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/attendance/qr-checkin", {
        qr_code: qrForm.qr_code,
        class_id: Number(qrForm.class_id),
      });
      show("Checked in via QR");
      setModalOpen(false);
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
      <div className="flex items-center justify-between flex-wrap gap-3">
        <p className="text-sm text-ink2">
          {records.length} check-in{records.length !== 1 ? "s" : ""}
        </p>
        {canMark && (
          <div className="flex gap-2">
            <button className="btn btn-ghost" onClick={() => openModal("qr")}>
              QR Check-in
            </button>
            <button className="btn btn-accent" onClick={() => openModal("manual")}>
              + Mark Attendance
            </button>
          </div>
        )}
      </div>

      {records.length === 0 ? (
        <EmptyState
          title="No check-ins recorded"
          hint={canMark ? "Mark attendance manually or scan a member's QR code." : "Your class check-ins will show up here."}
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-ink2 text-[0.65rem] uppercase tracking-widest font-mono">
                <th className="p-4">Member</th>
                <th className="p-4">Class</th>
                <th className="p-4">Method</th>
                <th className="p-4">Checked In</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} className="border-b border-line last:border-0">
                  <td className="p-4 font-semibold text-ink">Member #{r.member_id}</td>
                  <td className="p-4 text-ink2">Class #{r.class_id}</td>
                  <td className="p-4">
                    <span className="badge bg-[#F3EFE3] text-ink2 border-line">
                      {r.check_in_method}
                    </span>
                  </td>
                  <td className="p-4 text-ink2 font-mono">
                    {r.check_in_time ? new Date(r.check_in_time).toLocaleString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={mode === "qr" ? "QR Check-in" : "Mark Attendance"}
      >
        {mode === "manual" ? (
          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div>
              <label className="label">Member ID</label>
              <input
                type="number"
                required
                className="input"
                value={form.member_id}
                onChange={(e) => setForm({ ...form, member_id: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Class ID</label>
              <input
                type="number"
                required
                className="input"
                value={form.class_id}
                onChange={(e) => setForm({ ...form, class_id: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Check-in Method</label>
              <select
                className="input"
                value={form.check_in_method}
                onChange={(e) => setForm({ ...form, check_in_method: e.target.value })}
              >
                <option>Manual</option>
                <option>Biometric</option>
                <option>Card</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving ? "Saving…" : "Mark Attendance"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleQrSubmit} className="space-y-4">
            <div>
              <label className="label">QR Code</label>
              <input
                required
                className="input"
                placeholder="member:14"
                value={qrForm.qr_code}
                onChange={(e) => setQrForm({ ...qrForm, qr_code: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Class ID</label>
              <input
                type="number"
                required
                className="input"
                value={qrForm.class_id}
                onChange={(e) => setQrForm({ ...qrForm, class_id: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving ? "Checking in…" : "Check In"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
