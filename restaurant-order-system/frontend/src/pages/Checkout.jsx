import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errMsg } from "../api";
import { money } from "../utils";

export default function Checkout() {
  const nav = useNavigate();
  const [cart, setCart] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get("/cart").then((r) => setCart(r.data)).catch((e) => toast.error(errMsg(e))); }, []);

  // Flow: create order from cart -> create Stripe session -> redirect.
  // Payment is NOT marked paid here; only the Stripe webhook on the backend does that.
  const pay = async () => {
    setBusy(true);
    try {
      const { data: order } = await api.post("/orders");
      toast.success("Order placed successfully");
      try {
        const { data } = await api.post("/payments/create-checkout-session", null, { params: { order_id: order.id } });
        window.location.href = data.checkout_url;
      } catch (e) {
        toast.error(errMsg(e, "Payment failed to start. You can pay from your orders page."));
        nav(`/orders/${order.id}`);
      }
    } catch (e) {
      toast.error(errMsg(e, "Could not place order"));
      setBusy(false);
    }
  };

  if (!cart) return <p className="text-center">Loading...</p>;
  if (cart.items.length === 0)
    return <div className="card text-center">Cart is empty. <Link className="text-orange-600" to="/menu">Browse menu</Link></div>;

  return (
    <div className="card mx-auto max-w-lg space-y-3">
      <h1 className="text-xl font-bold">Checkout</h1>
      {cart.items.map((i) => (
        <div key={i.id} className="flex justify-between text-sm"><span>{i.name} × {i.quantity}</span><span>{money(i.subtotal)}</span></div>
      ))}
      <hr />
      <div className="flex justify-between text-lg font-bold"><span>Total</span><span>{money(cart.total)}</span></div>
      <button className="btn w-full" disabled={busy} onClick={pay}>{busy ? "Redirecting to Stripe..." : "Place order & pay with Stripe"}</button>
    </div>
  );
}
