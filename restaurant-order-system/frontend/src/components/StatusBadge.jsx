const colors = {
  ORDER_PLACED: "bg-blue-100 text-blue-700", CONFIRMED: "bg-indigo-100 text-indigo-700",
  PREPARING: "bg-amber-100 text-amber-700", READY: "bg-lime-100 text-lime-700",
  COMPLETED: "bg-green-100 text-green-700", CANCELLED: "bg-red-100 text-red-700",
  PENDING: "bg-yellow-100 text-yellow-700",
};
export default function StatusBadge({ status }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${colors[status] || "bg-stone-100"}`}>{status}</span>;
}
