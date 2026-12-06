export default function StatCard({ label, value, index, suffix }) {
  return (
    <div className="border-r border-line last:border-r-0 px-5 py-4 first:pl-0 last:pr-0">
      <div className="flex items-baseline gap-2 text-ink2 text-[0.65rem] font-mono uppercase tracking-widest mb-2">
        <span>{String(index).padStart(2, "0")}</span>
        <span>{label}</span>
      </div>
      <div className="scoreboard-num text-4xl md:text-5xl text-ink">
        {value}
        {suffix && <span className="text-xl text-ink2 ml-1">{suffix}</span>}
      </div>
    </div>
  );
}
