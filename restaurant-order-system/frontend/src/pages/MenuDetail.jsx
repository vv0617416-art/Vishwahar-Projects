import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errMsg } from "../api";
import { useAuth } from "../context/AuthContext";
import { money } from "../utils";

export default function MenuDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [item, setItem] = useState(null);
  const [qty, setQty] = useState(1);
  const [err, setErr] = useState("");

  useEffect(() => {
    api.get(`/menu/${id}`).then((r) => setItem(r.data)).catch((e) => setErr(errMsg(e, "Food item not found")));
  }, [id]);

  const add = async () => {
    if (!user) { toast.info("Please login first"); return nav("/login"); }
    try {
      await api.post("/cart/items", { menu_item_id: item.id, quantity: Number(qty) });
      toast.success("Added to cart");
    } catch (e) { toast.error(errMsg(e)); }
  };

  if (err) return <p className="text-center text-red-600">{err}</p>;
  if (!item) return <p className="text-center">Loading...</p>;
  return (
    <div className="card mx-auto grid max-w-3xl gap-6 md:grid-cols-2">
      {item.image_url ? <img src={item.image_url} alt={item.name} className="h-64 w-full rounded-lg object-cover" />
        : <div className="flex h-64 items-center justify-center rounded-lg bg-stone-100 text-6xl">🍛</div>}
      <div className="space-y-3">
        <Link to="/menu" className="text-sm text-orange-600">← Back to menu</Link>
        <h1 className="text-2xl font-bold">{item.name}</h1>
        <p className="text-stone-600">{item.description}</p>
        <p className="text-xl font-bold">{money(item.price)}</p>
        {item.is_available ? (
          <div className="flex items-center gap-2">
            <input type="number" min="1" className="input !w-20" value={qty} onChange={(e) => setQty(e.target.value)} />
            <button className="btn" onClick={add}>Add to cart</button>
          </div>
        ) : <p className="font-medium text-red-600">Currently unavailable</p>}
      </div>
    </div>
  );
}
