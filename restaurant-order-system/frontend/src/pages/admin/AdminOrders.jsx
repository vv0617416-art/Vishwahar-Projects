import { useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import api, { errMsg } from "../../api";
import StatusBadge from "../../components/StatusBadge";
import { money, fmtDate } from "../../utils";

const STATUSES = ["ORDER_PLACED", "CONFIRMED", "PREPARING", "READY", "COMPLETED", "CANCELLED"];

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);
  const [missing, setMissing] = useState(false);
  const [manual, setManual] = useState({ id: "", status: "CONFIRMED" });

  const load = useCallback(() => {
    api.get("/orders/admin/all").then((r) => setOrders(r.data)).catch((e) => {
      if ([404, 405].includes(e.response?.status)) setMissing(true); else toast.error(errMsg(e));
    });
  }, []);
  useEffect(load, [load]);

  const update = async (id, status) => {
    try { await api.put(`/orders/${id}/status`, { status }); toast.success(`Order #${id} → ${status}`); load(); }
    catch (e) { toast.error(errMsg(e, "Invalid status change")); }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Manage Orders</h1>

      <div className="card flex flex-wrap items-end gap-2">
        <label className="text-sm">Order ID<input className="input mt-1 !w-28" type="number" value={manual.id} onChange={(e) => setManual({ ...manual, id: e.target.value })} /></label>
        <label className="text-sm">New status
          <select className="input mt-1" value={manual.status} onChange={(e) => setManual({ ...manual, status: e.target.value })}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <button className="btn" onClick={() => manual.id ? update(manual.id, manual.status) : toast.error("Enter an order ID")}>Update status</button>
      </div>

      {missing && <p className="card text-sm text-amber-700">Order list needs the backend endpoint <code>GET /orders/admin/all</code> (see BACKEND_ADMIN_ENDPOINTS.md). Meanwhile use the form above.</p>}
      {orders?.map((o) => (
        <div key={o.id} className="card flex flex-wrap items-center justify-between gap-3">
          <div><p className="font-semibold">Order #{o.id} · user {o.user_id}</p><p className="text-sm text-stone-500">{fmtDate(o.created_at)} · {money(o.total_amount)}</p></div>
          <div className="flex items-center gap-2">
            <StatusBadge status={o.status} />
            <select className="input !w-auto" value={o.status} onChange={(e) => update(o.id, e.target.value)}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
      ))}
    </div>
  );
}
