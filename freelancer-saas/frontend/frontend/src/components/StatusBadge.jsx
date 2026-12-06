const COLORS = {
  Draft: "bg-slate-100 text-slate-600",
  Open: "bg-blue-100 text-blue-700",
  "In Progress": "bg-amber-100 text-amber-700",
  Completed: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-red-100 text-red-700",
  Closed: "bg-slate-200 text-slate-600",
  Pending: "bg-amber-100 text-amber-700",
  Accepted: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-red-100 text-red-700",
  Withdrawn: "bg-slate-100 text-slate-500",
  Active: "bg-emerald-100 text-emerald-700",
  Disputed: "bg-red-100 text-red-700",
  Funded: "bg-blue-100 text-blue-700",
  Submitted: "bg-amber-100 text-amber-700",
  Approved: "bg-emerald-100 text-emerald-700",
  Successful: "bg-emerald-100 text-emerald-700",
  Failed: "bg-red-100 text-red-700",
  Refunded: "bg-slate-200 text-slate-600",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`badge ${COLORS[status] || "bg-slate-100 text-slate-600"}`}>
      {status}
    </span>
  );
}
