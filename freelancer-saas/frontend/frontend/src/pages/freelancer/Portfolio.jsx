import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function Portfolio() {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", project_url: "" });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    api.get("/freelancer/portfolio").then((res) => setItems(res.data)).catch(() => setItems([]));
  };
  useEffect(load, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      let image_url = "";
      if (file) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await api.post("/freelancer/portfolio/image", fd, { headers: { "Content-Type": "multipart/form-data" } });
        image_url = res.data.image_url;
      }
      await api.post("/freelancer/portfolio", { ...form, image_url });
      setForm({ title: "", description: "", project_url: "" });
      setFile(null);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to add portfolio item");
    }
  };

  if (!items) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">My Portfolio</h1>

      <form onSubmit={submit} className="card space-y-3">
        <h2 className="font-semibold">Add portfolio item</h2>
        {error && <div className="text-sm bg-red-50 text-red-600 px-3 py-2 rounded-lg">{error}</div>}
        <input required className="input" placeholder="Title" value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea className="input" placeholder="Description" value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input className="input" placeholder="Project URL" value={form.project_url}
          onChange={(e) => setForm({ ...form, project_url: e.target.value })} />
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="text-sm" />
        <button className="btn-primary">Add to Portfolio</button>
      </form>

      <div className="grid md:grid-cols-2 gap-4">
        {items.map((p) => (
          <div key={p.id} className="card">
            {p.image_url && <img src={p.image_url} alt={p.title} className="rounded-lg mb-2 h-32 w-full object-cover" />}
            <h3 className="font-semibold">{p.title}</h3>
            <p className="text-sm text-slate-500">{p.description}</p>
            {p.project_url && <a href={p.project_url} target="_blank" rel="noreferrer" className="text-xs text-brand-600 underline">{p.project_url}</a>}
          </div>
        ))}
        {items.length === 0 && <p className="text-sm text-slate-400">No portfolio items yet.</p>}
      </div>
    </div>
  );
}
