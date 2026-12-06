import { useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import api, { errMsg } from "../../api";
import StatusBadge from "../../components/StatusBadge";
import { fmtDate } from "../../utils";

export default function AdminReservations() {
  const [list, setList] = useState(null);
  const [missing, setMissing] = useState(false);

  const load = useCallback(() => {
    api.get("/reservations/admin/all").then((r) => setList(r.data)).catch((e) => {
      if ([404, 405].includes(e.response?.status)) setMissing(true); else toast.error(errMsg(e));
    });
  }, []);
  useEffect(load, [load]);

  const cancel = async (id) => {
    try { await api.post(`/reservations/${id}/cancel`); toast.success("Reservation cancelled"); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Manage Reservations</h1>
      {missing && <p className="card text-sm text-amber-700">Needs backend endpoint <code>GET /reservations/admin/all</code> (see BACKEND_ADMIN_ENDPOINTS.md).</p>}
      {list?.length === 0 && <p className="card text-center text-stone-500">No reservations.</p>}
      {list?.map((r) => (
        <div key={r.id} className="card flex flex-wrap items-center justify-between gap-2">
          <div><p className="font-semibold">#{r.id} · Table {r.table_id} · user {r.user_id}</p><p className="text-sm text-stone-500">{fmtDate(r.reservation_date)} · {r.number_of_guests} guests</p></div>
          <div className="flex items-center gap-2"><StatusBadge status={r.status} />
            {["PENDING", "CONFIRMED"].includes(r.status) && <button className="btn-danger" onClick={() => cancel(r.id)}>Cancel</button>}</div>
        </div>
      ))}
    </div>
  );
}
