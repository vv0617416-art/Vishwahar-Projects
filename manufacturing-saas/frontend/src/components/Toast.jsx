import { CheckCircle, X } from "lucide-react";
import { useToast } from "../context/ToastContext";

export default function Toast() {
  const { toast, hideToast } = useToast();

  if (!toast) {
    return null;
  }

  return (
    <div className="fixed right-4 top-24 z-[9999] w-[340px] rounded-xl bg-green-600 px-4 py-4 text-white shadow-2xl sm:right-6">
      <div className="flex items-start gap-3">

        {/* Success Icon */}
        <div className="mt-0.5 flex-shrink-0">
          <CheckCircle
            size={23}
            className="text-white"
          />
        </div>

        {/* Message */}
        <div className="flex-1">
          <p className="text-sm font-bold text-white">
            Success
          </p>

          <p className="mt-1 text-sm text-white">
            {toast}
          </p>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={hideToast}
          className="flex-shrink-0 rounded-md p-1 text-white transition hover:bg-green-700"
          aria-label="Close notification"
        >
          <X size={18} />
        </button>

      </div>
    </div>
  );
}