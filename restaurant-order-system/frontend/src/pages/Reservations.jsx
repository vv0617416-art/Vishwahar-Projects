import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errMsg } from "../api";
import StatusBadge from "../components/StatusBadge";
import { fmtDate } from "../utils";

export default function Reservations() {
  const [list, setList] = useState(null);
  const [tables, setTables] = useState({});

  const load = useCallback(() => {
    api.get("/reservations").then((r) => setList(r.data)).catch((e) => toast.error(errMsg(e)));
  }, []);
  useEffect(() => {
    load();
    api.get("/reservations/tables").then((r) => setTables(Object.fromEntries(r.data.map((t) => [t.id, t])))).catch(() => {});
  }, [load]);

  const cancel = async (id) => {
    try { await api.post(`/reservations/${id}/cancel`); toast.success("Reservation cancelled"); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  if (!list) return <p className="text-center">Loading...</p>;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">My reservations</h1>
        <Link to="/reservations/create" className="btn">+ Reserve a table</Link>
      </div>
      {list.length === 0 && <div className="card text-center text-stone-500">No reservations yet.</div>}
      {list.map((r) => (
        <div key={r.id} className="card flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-semibold">Table {tables[r.table_id]?.table_number ?? r.table_id} · {r.number_of_guests} guest(s)</p>
            <p className="text-sm text-stone-500">{fmtDate(r.reservation_date)}</p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={r.status} />
            {["PENDING", "CONFIRMED"].includes(r.status) && <button className="btn-danger" onClick={() => cancel(r.id)}>Cancel</button>}
          </div>
        </div>
      ))}
    </div>
  );
}
