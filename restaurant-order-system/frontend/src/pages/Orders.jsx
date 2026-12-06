import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errMsg } from "../api";
import StatusBadge from "../components/StatusBadge";
import { money, fmtDate } from "../utils";

export default function Orders() {
  const [orders, setOrders] = useState(null);
  useEffect(() => { api.get("/orders").then((r) => setOrders(r.data)).catch((e) => toast.error(errMsg(e))); }, []);

  if (!orders) return <p className="text-center">Loading...</p>;
  if (orders.length === 0) return <div className="card text-center">No orders yet. <Link className="text-orange-600" to="/menu">Order something!</Link></div>;
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">Order history</h1>
      {orders.map((o) => (
        <Link key={o.id} to={`/orders/${o.id}`} className="card flex flex-wrap items-center justify-between gap-2 hover:border-orange-400">
          <div><p className="font-semibold">Order #{o.id}</p><p className="text-sm text-stone-500">{fmtDate(o.created_at)} · {o.items.length} item(s)</p></div>
          <div className="flex items-center gap-3"><StatusBadge status={o.status} /><span className="font-bold">{money(o.total_amount)}</span></div>
        </Link>
      ))}
    </div>
  );
}
