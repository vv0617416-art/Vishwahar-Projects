import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast, getErrorMessage } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Badge from "../components/Badge.jsx";

export default function Bookings() {
  const { user } = useAuth();
  const { show } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  function load() {
    setLoading(true);
    api
      .get("/bookings/")
      .then((res) => setBookings(res.data))
      .catch((err) => show(getErrorMessage(err), "error"))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleCancel(b) {
    if (!confirm("Cancel this booking?")) return;
    setCancellingId(b.id);
    try {
      await api.delete(`/bookings/${b.id}`);
      show("Booking cancelled");
      load();
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setCancellingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-ink2">
        {bookings.length} booking{bookings.length !== 1 ? "s" : ""}
      </p>

      {bookings.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          hint={user?.role === "member" ? "Book a class to see it here." : "Bookings made by members will appear here."}
          action={
            user?.role === "member" && (
              <Link to="/classes" className="btn btn-primary">
                Browse Classes
              </Link>
            )
          }
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-ink2 text-[0.65rem] uppercase tracking-widest font-mono">
                <th className="p-4">Class</th>
                <th className="p-4">Member</th>
                <th className="p-4">Booked At</th>
                <th className="p-4">Status</th>
                <th className="p-4"></th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-b border-line last:border-0">
                  <td className="p-4 font-semibold text-ink">Class #{b.class_id}</td>
                  <td className="p-4 text-ink2 font-mono">Member #{b.member_id}</td>
                  <td className="p-4 text-ink2 font-mono">
                    {b.booked_at ? new Date(b.booked_at).toLocaleString() : "—"}
                  </td>
                  <td className="p-4">
                    <Badge>{b.booking_status}</Badge>
                  </td>
                  <td className="p-4 text-right">
                    {b.booking_status === "Booked" && (
                      <button
                        className="btn btn-danger"
                        disabled={cancellingId === b.id}
                        onClick={() => handleCancel(b)}
                      >
                        {cancellingId === b.id ? "Cancelling…" : "Cancel"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
