import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errMsg } from "../api";
import StatusBadge from "../components/StatusBadge";
import { money, fmtDate } from "../utils";

const FLOW = ["ORDER_PLACED", "CONFIRMED", "PREPARING", "READY", "COMPLETED"];

export default function OrderDetail() {
  const { id } = useParams();
  const [o, setO] = useState(null);
  const [err, setErr] = useState("");

  const load = useCallback(() => {
    api.get(`/orders/${id}`).then((r) => setO(r.data)).catch((e) => setErr(errMsg(e, "Order not found")));
  }, [id]);

  // Poll so the customer can track status changes
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t); }, [load]);

  const cancel = async () => {
    try { await api.post(`/orders/${id}/cancel`); toast.success("Order cancelled"); load(); } catch (e) { toast.error(errMsg(e)); }
  };
  const pay = async () => {
    try {
      const { data } = await api.post("/payments/create-checkout-session", null, { params: { order_id: id } });
      window.location.href = data.checkout_url;
    } catch (e) { toast.error(errMsg(e, "Payment failed")); }
  };

  if (err) return <p className="text-center text-red-600">{err}</p>;
  if (!o) return <p className="text-center">Loading...</p>;
  const step = FLOW.indexOf(o.status);

  return (
    <div className="card mx-auto max-w-2xl space-y-4">
      <Link to="/orders" className="text-sm text-orange-600">← All orders</Link>
      <div className="flex items-center justify-between"><h1 className="text-xl font-bold">Order #{o.id}</h1><StatusBadge status={o.status} /></div>
      <p className="text-sm text-stone-500">{fmtDate(o.created_at)}</p>

      {o.status !== "CANCELLED" && (
        <ol className="flex flex-wrap gap-2 text-xs">
          {FLOW.map((s, i) => (
            <li key={s} className={`rounded-full px-3 py-1 ${i <= step ? "bg-orange-600 text-white" : "bg-stone-100 text-stone-500"}`}>{s.replace("_", " ")}</li>
          ))}
        </ol>
      )}

      <div className="divide-y">
        {o.items.map((i) => (
          <div key={i.id} className="flex justify-between py-2 text-sm">
            <span>Item #{i.menu_item_id} × {i.quantity} @ {money(i.price)}</span><span>{money(i.subtotal)}</span>
          </div>
        ))}
      </div>
      <p className="text-right text-lg font-bold">Total: {money(o.total_amount)}</p>

      <div className="flex gap-2">
        {o.status === "ORDER_PLACED" && <button className="btn" onClick={pay}>Pay with Stripe</button>}
        {["ORDER_PLACED", "CONFIRMED"].includes(o.status) && <button className="btn-danger" onClick={cancel}>Cancel order</button>}
      </div>
    </div>
  );
}
