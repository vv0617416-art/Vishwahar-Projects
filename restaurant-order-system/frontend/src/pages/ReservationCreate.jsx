import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errMsg } from "../api";
import { toNaiveISO } from "../utils";

export default function ReservationCreate() {
  const nav = useNavigate();
  const [tables, setTables] = useState([]);
  const [when, setWhen] = useState("");
  const [guests, setGuests] = useState(2);
  const [tableId, setTableId] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get("/reservations/tables").then((r) => setTables(r.data)).catch((e) => toast.error(errMsg(e))); }, []);

  // Show only active tables that fit the party. Overlap/duplicate checks are enforced by the backend (409).
  const fitting = tables.filter((t) => t.is_available && t.capacity >= Number(guests));

  const submit = async (e) => {
    e.preventDefault();
    if (!when) return toast.error("Pick a date and time");
    if (new Date(when) <= new Date()) return toast.error("Cannot book a past date/time");
    if (!tableId) return toast.error("Select a table");
    setBusy(true);
    try {
      await api.post("/reservations", { table_id: tableId, reservation_date: toNaiveISO(when), number_of_guests: Number(guests) });
      toast.success("Reservation confirmed");
      nav("/reservations");
    } catch (err) {
      toast.error(errMsg(err, "Table already booked"));
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="card mx-auto max-w-lg space-y-4">
      <h1 className="text-xl font-bold">Reserve a table</h1>
      <label className="block text-sm">Date & time
        <input type="datetime-local" className="input mt-1" value={when} onChange={(e) => setWhen(e.target.value)} />
      </label>
      <label className="block text-sm">Number of guests
        <input type="number" min="1" className="input mt-1" value={guests} onChange={(e) => { setGuests(e.target.value); setTableId(null); }} />
      </label>
      <div>
        <p className="mb-2 text-sm">Available tables</p>
        {fitting.length === 0 ? <p className="text-sm text-stone-500">No table fits {guests} guests.</p> : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {fitting.map((t) => (
              <button type="button" key={t.id} onClick={() => setTableId(t.id)}
                className={`rounded-lg border p-3 text-sm ${tableId === t.id ? "border-orange-600 bg-orange-50" : "bg-white"}`}>
                <b>Table {t.table_number}</b><br />{t.capacity} seats
              </button>
            ))}
          </div>
        )}
      </div>
      <button className="btn w-full" disabled={busy}>{busy ? "Booking..." : "Confirm reservation"}</button>
    </form>
  );
}
