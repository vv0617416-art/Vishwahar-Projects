import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

export default function CreateProject() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "", description: "", budget_min: "", budget_max: "", deadline: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/projects/", {
        ...form,
        budget_min: parseFloat(form.budget_min),
        budget_max: parseFloat(form.budget_max),
      });
      navigate(`/client/projects/${res.data.project_id}`);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto card">
      <h1 className="text-xl font-bold mb-1">Post a new project</h1>
      <p className="text-sm text-slate-500 mb-6">
        Projects start as <span className="font-medium">Draft</span>. Freelancers can submit proposals once it's open for bidding.
      </p>

      {error && <div className="mb-4 text-sm bg-red-50 text-red-600 px-3 py-2 rounded-lg">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Title</label>
          <input required className="input" value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea required rows={4} className="input" value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Budget Min (₹)</label>
            <input type="number" required className="input" value={form.budget_min}
              onChange={(e) => setForm({ ...form, budget_min: e.target.value })} />
          </div>
          <div>
            <label className="label">Budget Max (₹)</label>
            <input type="number" required className="input" value={form.budget_max}
              onChange={(e) => setForm({ ...form, budget_max: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="label">Deadline</label>
          <input type="date" required className="input" value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
        </div>
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? "Creating..." : "Create Project"}
        </button>
      </form>
    </div>
  );
}
