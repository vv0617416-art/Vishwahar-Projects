import { useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import api, { errMsg } from "../../api";
import Pagination from "../../components/Pagination";
import { money } from "../../utils";

const empty = { name: "", description: "", category_id: "", price: "", is_available: true };

export default function AdminMenu() {
  const [data, setData] = useState({ items: [], total_pages: 1 });
  const [page, setPage] = useState(1);
  const [f, setF] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [catName, setCatName] = useState("");
  const [cats, setCats] = useState([]); // categories created in this session (backend has no list endpoint)

  const load = useCallback(() => {
    api.get("/menu", { params: { page, limit: 8 } }).then((r) => setData(r.data)).catch((e) => toast.error(errMsg(e)));
  }, [page]);
  useEffect(load, [load]);

  const addCategory = async (e) => {
    e.preventDefault();
    try {
      const { data: c } = await api.post("/menu/categories", { name: catName });
      setCats((x) => [...x, c]); setCatName("");
      toast.success(`Category created (ID ${c.id})`);
    } catch (err) { toast.error(errMsg(err)); }
  };

  const save = async (e) => {
    e.preventDefault();
    const body = { ...f, category_id: Number(f.category_id), price: Number(f.price) };
    try {
      if (editId) { await api.put(`/menu/${editId}`, body); toast.success("Food item updated"); }
      else { await api.post("/menu", body); toast.success("Food item created"); }
      setF(empty); setEditId(null); load();
    } catch (err) { toast.error(errMsg(err)); }
  };

  const toggle = async (m) => {
    try { await api.put(`/menu/${m.id}`, { is_available: !m.is_available }); load(); } catch (e) { toast.error(errMsg(e)); }
  };
  const del = async (m) => {
    if (!window.confirm(`Delete "${m.name}"?`)) return;
    try { await api.delete(`/menu/${m.id}`); toast.success("Food item deleted"); load(); } catch (e) { toast.error(errMsg(e)); }
  };
  const upload = async (m, file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Invalid image upload");
    const fd = new FormData(); fd.append("file", file);
    try { await api.post(`/menu/${m.id}/image`, fd); toast.success("Image uploaded"); load(); } catch (e) { toast.error(errMsg(e, "Invalid image upload")); }
  };
  const edit = (m) => { setEditId(m.id); setF({ name: m.name, description: m.description || "", category_id: m.category_id, price: m.price, is_available: m.is_available }); window.scrollTo(0, 0); };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Manage Menu</h1>

      <form onSubmit={addCategory} className="card flex flex-wrap items-center gap-2">
        <input className="input !w-56" placeholder="New category (Veg, Non-Veg, Desserts)" required value={catName} onChange={(e) => setCatName(e.target.value)} />
        <button className="btn">Add category</button>
        <span className="text-xs text-stone-500">{cats.map((c) => `${c.name}=ID ${c.id}`).join(" · ")}</span>
      </form>

      <form onSubmit={save} className="card grid gap-3 sm:grid-cols-2">
        <h2 className="font-semibold sm:col-span-2">{editId ? `Edit item #${editId}` : "Add food item"}</h2>
        <input className="input" placeholder="Name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input className="input" type="number" placeholder="Category ID" required value={f.category_id} onChange={(e) => setF({ ...f, category_id: e.target.value })} />
        <input className="input" type="number" step="0.01" min="0" placeholder="Price" required value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.is_available} onChange={(e) => setF({ ...f, is_available: e.target.checked })} /> Available</label>
        <textarea className="input sm:col-span-2" placeholder="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        <div className="flex gap-2 sm:col-span-2">
          <button className="btn">{editId ? "Update" : "Create"}</button>
          {editId && <button type="button" className="btn-ghost" onClick={() => { setEditId(null); setF(empty); }}>Cancel</button>}
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b text-stone-500"><th className="p-2">Image</th><th>Name</th><th>Cat.</th><th>Price</th><th>Available</th><th>Actions</th></tr></thead>
          <tbody>
            {data.items.map((m) => (
              <tr key={m.id} className="border-b">
                <td className="p-2">{m.image_url ? <img src={m.image_url} className="h-10 w-10 rounded object-cover" /> : "—"}</td>
                <td>{m.name}</td><td>{m.category_id}</td><td>{money(m.price)}</td>
                <td><input type="checkbox" checked={m.is_available} onChange={() => toggle(m)} /></td>
                <td className="space-x-2 whitespace-nowrap">
                  <label className="btn-ghost inline-block">Image<input type="file" accept="image/*" hidden onChange={(e) => upload(m, e.target.files[0])} /></label>
                  <button className="btn-ghost" onClick={() => edit(m)}>Edit</button>
                  <button className="btn-danger" onClick={() => del(m)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} totalPages={data.total_pages} onChange={setPage} />
      </div>
    </div>
  );
}
