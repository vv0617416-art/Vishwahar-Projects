import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import Loader from "../../components/Loader";

const PAGE_SIZE = 6;

export default function BrowseProjects() {
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState("");
  const [keyword, setKeyword] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    api
      .get("/projects/")
      .then((res) => setProjects(res.data))
      .catch((err) =>
        setError(
          err.response?.data?.detail || "Failed to load projects"
        )
      );
  }, []);

  const filtered = useMemo(() => {
    if (!projects) return [];

    // Freelancers can browse Open, Draft and In Progress projects
    let list = projects.filter(
      (p) =>
        p.status === "Open" ||
        p.status === "Draft" ||
        p.status === "In Progress"
    );

    // Search
    if (keyword.trim()) {
      const kw = keyword.toLowerCase();

      list = list.filter(
        (p) =>
          p.title?.toLowerCase().includes(kw) ||
          p.description?.toLowerCase().includes(kw)
      );
    }

    // Sorting
    if (sort === "budget_high") {
      list = [...list].sort(
        (a, b) => (b.budget_max || 0) - (a.budget_max || 0)
      );
    }

    if (sort === "budget_low") {
      list = [...list].sort(
        (a, b) => (a.budget_max || 0) - (b.budget_max || 0)
      );
    }

    if (sort === "deadline") {
      list = [...list].sort(
        (a, b) =>
          new Date(a.deadline || "9999-12-31") -
          new Date(b.deadline || "9999-12-31")
      );
    }

    if (sort === "newest") {
      list = [...list].sort((a, b) => b.id - a.id);
    }

    return list;
  }, [projects, keyword, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const paged = filtered.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  if (error) {
    return (
      <div className="text-red-600 text-sm">
        {error}
      </div>
    );
  }

  if (!projects) {
    return <Loader />;
  }

  return (
    <div className="space-y-4">

      {/* Page Header */}
      <h1 className="text-xl font-bold">
        Browse Projects
      </h1>

      {/* Search and Sort */}
      <div className="card flex flex-wrap gap-3 items-end">

        <div className="flex-1 min-w-[200px]">
          <label className="label">
            Search keyword
          </label>

          <input
            className="input"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
            placeholder="e.g. React dashboard"
          />
        </div>

        <div>
          <label className="label">
            Sort by
          </label>

          <select
            className="input"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          >
            <option value="newest">
              Newest
            </option>

            <option value="budget_high">
              Budget: High to Low
            </option>

            <option value="budget_low">
              Budget: Low to High
            </option>

            <option value="deadline">
              Deadline (soonest)
            </option>
          </select>
        </div>

      </div>

      {/* Projects */}
      <div className="grid md:grid-cols-2 gap-4">

        {paged.map((p) => (
          <Link
            to={`/freelancer/projects/${p.id}`}
            key={p.id}
            className="card hover:border-brand-400 block transition"
          >

            <div className="flex items-start justify-between">

              <h3 className="font-semibold">
                {p.title}
              </h3>

              <StatusBadge status={p.status} />

            </div>

            <p className="text-sm text-slate-500 mt-1 line-clamp-2">
              {p.description}
            </p>

            <p className="text-xs text-slate-400 mt-2">
              Budget ₹{p.budget_min || 0} - ₹{p.budget_max || 0}
              {" · "}
              Due {p.deadline || "Not specified"}
            </p>

          </Link>
        ))}

        {paged.length === 0 && (
          <p className="text-sm text-slate-400 col-span-2 text-center py-6">
            No matching projects.
          </p>
        )}

      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 text-sm">

          {Array.from(
            { length: totalPages },
            (_, i) => i + 1
          ).map((n) => (

            <button
              key={n}
              onClick={() => setPage(n)}
              className={`w-8 h-8 rounded-lg ${
                page === n
                  ? "bg-brand-500 text-white"
                  : "bg-white border border-slate-300"
              }`}
            >
              {n}
            </button>

          ))}

        </div>
      )}

    </div>
  );
}