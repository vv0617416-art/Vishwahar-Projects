export default function Modal({ open, onClose, title, children, width = "max-w-lg" }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto">
      <div
        className="fixed inset-0 bg-ink/50"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className={`relative w-full ${width} bg-panel border border-line rounded shadow-xl my-8`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-line">
          <h2 className="font-display text-xl text-ink tracking-wide">{title}</h2>
          <button
            onClick={onClose}
            className="text-ink2 hover:text-ink text-xl leading-none w-7 h-7 flex items-center justify-center rounded hover:bg-[#F3EFE3]"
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
