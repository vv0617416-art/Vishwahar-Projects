import { statusTone } from "../../utils/format";

export function Card({ children, className = "", ...rest }) {
  return (
    <div
      className={`bg-card border border-line rounded-xl shadow-[0_1px_2px_rgba(16,19,26,0.04)] ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        {eyebrow && (
          <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-amber-deep mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-2xl font-semibold text-text">{title}</h1>
        {description && (
          <p className="text-sm text-text-muted mt-1 max-w-xl">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...rest
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = {
    sm: "px-2.5 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-sm",
  };
  const variants = {
    primary: "bg-ink text-white hover:bg-ink-soft",
    accent: "bg-amber text-ink hover:bg-amber-deep hover:text-white",
    outline: "border border-line bg-card text-text hover:bg-paper",
    ghost: "text-text-muted hover:bg-paper hover:text-text",
    danger: "bg-danger text-white hover:bg-red-700",
  };
  return (
    <button
      type={type}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Field({ label, error, hint, children, required }) {
  return (
    <label className="block">
      {label && (
        <span className="block text-xs font-medium text-text mb-1.5">
          {label}
          {required && <span className="text-danger"> *</span>}
        </span>
      )}
      {children}
      {hint && !error && (
        <span className="block text-[11px] text-text-soft mt-1">{hint}</span>
      )}
      {error && (
        <span className="block text-[11px] text-danger mt-1">{error}</span>
      )}
    </label>
  );
}

const controlClass =
  "w-full rounded-lg border border-line bg-card px-3 py-2 text-sm text-text placeholder:text-text-soft focus:border-ink outline-none transition-colors";

export function Input({ className = "", error, ...rest }) {
  return (
    <input
      className={`${controlClass} ${error ? "border-danger" : ""} ${className}`}
      {...rest}
    />
  );
}

export function Textarea({ className = "", error, ...rest }) {
  return (
    <textarea
      className={`${controlClass} ${error ? "border-danger" : ""} ${className}`}
      rows={3}
      {...rest}
    />
  );
}

export function Select({ className = "", error, children, ...rest }) {
  return (
    <select
      className={`${controlClass} ${error ? "border-danger" : ""} ${className}`}
      {...rest}
    >
      {children}
    </select>
  );
}

export function StatusBadge({ status }) {
  const tone = statusTone(status);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-mono uppercase tracking-wide ${tone.bg} ${tone.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
      {status}
    </span>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="h-10 w-10 rounded-lg border border-dashed border-line mb-4 flex items-center justify-center text-text-soft font-mono text-xs">
        --
      </div>
      <p className="font-display text-sm font-semibold text-text">{title}</p>
      {description && (
        <p className="text-xs text-text-muted mt-1 max-w-xs">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Spinner({ className = "" }) {
  return (
    <div
      className={`h-4 w-4 rounded-full border-2 border-line border-t-ink animate-spin ${className}`}
    />
  );
}

export function LoadingBlock({ label = "Loading…" }) {
  return (
    <div className="flex items-center gap-2 py-16 justify-center text-text-muted text-sm">
      <Spinner />
      {label}
    </div>
  );
}

export function Banner({ tone = "danger", children }) {
  const tones = {
    danger: "bg-danger-soft text-danger border-danger/20",
    success: "bg-success-soft text-success border-success/20",
    info: "bg-info-soft text-info border-info/20",
    amber: "bg-amber-soft text-amber-deep border-amber/30",
  };
  return (
    <div className={`border rounded-lg px-3.5 py-2.5 text-sm ${tones[tone]}`}>
      {children}
    </div>
  );
}

export function Table({ columns, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line">
            {columns.map((col) => (
              <th
                key={col}
                className="text-left font-mono text-[10px] uppercase tracking-[0.1em] text-text-soft font-medium px-4 py-3 whitespace-nowrap"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function Modal({ open, onClose, title, children, width = "max-w-lg" }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${width} bg-card rounded-xl border border-line shadow-xl max-h-[90vh] overflow-y-auto`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-line sticky top-0 bg-card">
          <h2 className="font-display text-base font-semibold text-text">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="text-text-soft hover:text-text text-lg leading-none px-1.5 py-0.5 rounded hover:bg-paper"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function StatCard({ label, value, sub, tone = "default" }) {
  const tones = {
    default: "text-text",
    danger: "text-danger",
    amber: "text-amber-deep",
    success: "text-success",
  };
  return (
    <Card className="p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-text-soft">
        {label}
      </p>
      <p className={`font-display text-2xl font-semibold mt-1.5 ${tones[tone]}`}>
        {value}
      </p>
      {sub && <p className="text-xs text-text-muted mt-1">{sub}</p>}
    </Card>
  );
}

export function IconButton({ children, className = "", ...rest }) {
  return (
    <button
      className={`inline-flex items-center justify-center h-8 w-8 rounded-lg border border-line text-text-muted hover:text-text hover:bg-paper transition-colors ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
