import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errMsg } from "../api";
import { useAuth } from "../context/AuthContext";
import Pagination from "../components/Pagination";
import { money } from "../utils";

const CATEGORIES = ["All", "Veg", "Non-Veg", "Desserts"]; // names must match categories created by admin
const LIMIT = 8;

export default function Menu() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [data, setData] = useState({ items: [], total: 0, total_pages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");          // debounced search
  const [category, setCategory] = useState("All");
  const [minP, setMinP] = useState("");
  const [maxP, setMaxP] = useState("");
  const [onlyAvail, setOnlyAvail] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { const t = setTimeout(() => { setQ(search); setPage(1); }, 400); return () => clearTimeout(t); }, [search]);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: LIMIT };
    if (q) params.search = q;
    if (category !== "All") params.category = category;
    if (minP !== "") params.min_price = minP;
    if (maxP !== "") params.max_price = maxP;
    if (onlyAvail) params.is_available = true;
    api.get("/menu", { params })
      .then((r) => setData(r.data))
      .catch((e) => toast.error(errMsg(e, "Failed to load menu")))
      .finally(() => setLoading(false));
  }, [page, q, category, minP, maxP, onlyAvail]);

  const reset = (fn) => (v) => { fn(v); setPage(1); };

  const addToCart = async (item) => {
    if (!user) { toast.info("Please login first"); return nav("/login"); }
    if (user.role === "ADMIN") return toast.error("Admins cannot place orders");
    try {
      await api.post("/cart/items", { menu_item_id: item.id, quantity: 1 });
      toast.success("Added to cart");
    } catch (e) { toast.error(errMsg(e, "Item unavailable")); }
  };

  return (
    <div>
      <div className="card mb-6 space-y-3">
        <input className="input" placeholder="Search food (e.g. Biryani)" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => reset(setCategory)(c)}
              className={`btn-ghost ${category === c ? "!bg-orange-600 !text-white" : ""}`}>{c}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span>Price ₹</span>
          <input className="input !w-24" type="number" min="0" placeholder="Min" value={minP} onChange={(e) => reset(setMinP)(e.target.value)} />
          <span>to</span>
          <input className="input !w-24" type="number" min="0" placeholder="Max" value={maxP} onChange={(e) => reset(setMaxP)(e.target.value)} />
          <label className="flex items-center gap-1 ml-4">
            <input type="checkbox" checked={onlyAvail} onChange={(e) => reset(setOnlyAvail)(e.target.checked)} /> Available only
          </label>
        </div>
      </div>

      {loading ? <p className="text-center">Loading...</p> : data.items.length === 0 ? (
        <p className="text-center text-stone-500">No food items found.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((m) => (
            <div key={m.id} className="card flex flex-col">
              <Link to={`/menu/${m.id}`}>
                {m.image_url ? <img src={m.image_url} alt={m.name} className="mb-3 h-36 w-full rounded-lg object-cover" />
                  : <div className="mb-3 flex h-36 items-center justify-center rounded-lg bg-stone-100 text-4xl">🍛</div>}
                <h3 className="font-semibold">{m.name}</h3>
              </Link>
              <p className="line-clamp-2 text-sm text-stone-500">{m.description}</p>
              <div className="mt-auto flex items-center justify-between pt-3">
                <span className="font-bold">{money(m.price)}</span>
                {m.is_available
                  ? <button className="btn !py-1" onClick={() => addToCart(m)}>Add</button>
                  : <span className="text-xs font-medium text-red-600">Unavailable</span>}
              </div>
            </div>
          ))}
        </div>
      )}
      <Pagination page={page} totalPages={data.total_pages} onChange={setPage} />
      <p className="mt-2 text-center text-xs text-stone-400">{data.total} items</p>
    </div>
  );
}
