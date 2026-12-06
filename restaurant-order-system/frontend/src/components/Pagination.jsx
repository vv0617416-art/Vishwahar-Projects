export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-1">
      <button className="btn-ghost" disabled={page === 1} onClick={() => onChange(page - 1)}>Previous</button>
      {pages.map((p) => (
        <button key={p} onClick={() => onChange(p)}
          className={`btn-ghost ${p === page ? "!bg-orange-600 !text-white" : ""}`}>{p}</button>
      ))}
      <button className="btn-ghost" disabled={page === totalPages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  );
}
