import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { errMsg } from "../../api";
import { money } from "../../utils";

const Stat = ({ label, value }) => (
  <div className="card"><p className="text-sm text-stone-500">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></div>
);

export default function Dashboard() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get("/analytics/dashboard").then((r) => setD(r.data)).catch((e) => toast.error(errMsg(e))); }, []);
  if (!d) return <p className="text-center">Loading...</p>;

  const by = d.orders_by_status || {};
  const max = Math.max(1, ...Object.values(by));
  const pending = (by.ORDER_PLACED || 0) + (by.CONFIRMED || 0) + (by.PREPARING || 0);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Admin Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total Orders" value={d.total_orders} />
        <Stat label="Total Revenue" value={money(d.total_revenue)} />
        <Stat label="Pending Orders" value={pending} />
        <Stat label="Total Reservations" value={d.total_reservations} />
        {d.today_orders !== undefined && <Stat label="Today's Orders" value={d.today_orders} />}
        {d.today_revenue !== undefined && <Stat label="Today's Revenue" value={money(d.today_revenue)} />}
        {d.today_reservations !== undefined && <Stat label="Today's Reservations" value={d.today_reservations} />}
        <Stat label="Top Selling Item" value={d.top_selling_item ? `${d.top_selling_item.name} (${d.top_selling_item.total_quantity})` : "—"} />
      </div>

      <div className="card">
        <h2 className="mb-3 font-semibold">Orders by status</h2>
        {Object.keys(by).length === 0 ? <p className="text-sm text-stone-500">No orders yet.</p> : (
          <div className="space-y-2">
            {Object.entries(by).map(([s, c]) => (
              <div key={s} className="flex items-center gap-3 text-sm">
                <span className="w-28 shrink-0">{s}</span>
                <div className="h-5 flex-1 rounded bg-stone-100"><div className="h-5 rounded bg-orange-500" style={{ width: `${(c / max) * 100}%` }} /></div>
                <span className="w-8 text-right">{c}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
