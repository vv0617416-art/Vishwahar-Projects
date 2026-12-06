export default function StatCard({ label, value, accent = "brand" }) {
  const colors = {
    brand: "text-brand-600 bg-brand-50",
    emerald: "text-emerald-600 bg-emerald-50",
    amber: "text-amber-600 bg-amber-50",
    red: "text-red-600 bg-red-50",
  };
  return (
    <div className="card">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
      <p className={`mt-2 text-2xl font-bold ${colors[accent]?.split(" ")[0] || "text-slate-800"}`}>
        {value}
      </p>
    </div>
  );
}
