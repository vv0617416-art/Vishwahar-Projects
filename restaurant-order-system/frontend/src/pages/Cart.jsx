import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errMsg } from "../api";
import { money } from "../utils";

export default function Cart() {
  const [cart, setCart] = useState(null);

  const load = useCallback(() => {
    api.get("/cart").then((r) => setCart(r.data)).catch((e) => toast.error(errMsg(e, "Failed to load cart")));
  }, []);
  useEffect(load, [load]);

  const setQty = async (item, quantity) => {
    if (quantity < 1) return toast.error("Quantity must be at least 1");
    try { await api.put(`/cart/items/${item.id}`, { quantity }); load(); } catch (e) { toast.error(errMsg(e)); }
  };
  const remove = async (item) => {
    try { await api.delete(`/cart/items/${item.id}`); toast.success("Item removed"); load(); } catch (e) { toast.error(errMsg(e)); }
  };
  const clear = async () => {
    try { await api.delete("/cart"); toast.success("Cart cleared"); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  if (!cart) return <p className="text-center">Loading...</p>;
  if (cart.items.length === 0)
    return <div className="card text-center">Your cart is empty. <Link className="text-orange-600" to="/menu">Browse menu</Link></div>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Your Cart</h1>
      <div className="card divide-y">
        {cart.items.map((i) => (
          <div key={i.id} className="flex flex-wrap items-center gap-3 py-3">
            <div className="min-w-40 flex-1"><p className="font-medium">{i.name}</p><p className="text-sm text-stone-500">{money(i.price)} each</p></div>
            <div className="flex items-center gap-2">
              <button className="btn-ghost" onClick={() => setQty(i, i.quantity - 1)}>−</button>
              <span className="w-6 text-center">{i.quantity}</span>
              <button className="btn-ghost" onClick={() => setQty(i, i.quantity + 1)}>+</button>
            </div>
            <span className="w-24 text-right font-semibold">{money(i.subtotal)}</span>
            <button className="btn-danger" onClick={() => remove(i)}>Remove</button>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <button className="btn-ghost" onClick={clear}>Clear cart</button>
        <div className="flex items-center gap-4">
          <span className="text-lg font-bold">Total: {money(cart.total)}</span>
          <Link to="/checkout" className="btn">Checkout</Link>
        </div>
      </div>
    </div>
  );
}
