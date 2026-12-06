export const ROLE_LABELS = {
  organization_admin: "Organization Admin",
  warehouse_manager: "Warehouse Manager",
  sales_executive: "Sales Executive",
  supplier: "Supplier",
};

export function roleLabel(role) {
  return ROLE_LABELS[role] || role;
}

export function formatCurrency(value) {
  const num = Number(value ?? 0);
  return num.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });
}

export function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Status → { dot, text, bg } used by the <StatusBadge /> component.
export const STATUS_TONES = {
  Draft: { dot: "bg-slate", text: "text-slate", bg: "bg-slate-soft" },
  Sent: { dot: "bg-info", text: "text-info", bg: "bg-info-soft" },
  Confirmed: { dot: "bg-success", text: "text-success", bg: "bg-success-soft" },
  Delivered: { dot: "bg-success", text: "text-success", bg: "bg-success-soft" },
  Cancelled: { dot: "bg-danger", text: "text-danger", bg: "bg-danger-soft" },

  Pending: { dot: "bg-amber", text: "text-amber-deep", bg: "bg-amber-soft" },
  Processing: { dot: "bg-info", text: "text-info", bg: "bg-info-soft" },
  Completed: { dot: "bg-success", text: "text-success", bg: "bg-success-soft" },
  Paid: { dot: "bg-success", text: "text-success", bg: "bg-success-soft" },
  Failed: { dot: "bg-danger", text: "text-danger", bg: "bg-danger-soft" },

  Requested: { dot: "bg-amber", text: "text-amber-deep", bg: "bg-amber-soft" },
  Approved: { dot: "bg-info", text: "text-info", bg: "bg-info-soft" },
  Dispatched: { dot: "bg-info", text: "text-info", bg: "bg-info-soft" },
  Received: { dot: "bg-success", text: "text-success", bg: "bg-success-soft" },
};

export function statusTone(status) {
  return (
    STATUS_TONES[status] || {
      dot: "bg-slate",
      text: "text-slate",
      bg: "bg-slate-soft",
    }
  );
}
