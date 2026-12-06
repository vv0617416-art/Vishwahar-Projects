import { useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import api, { errMsg } from "../../api";

export default function AdminTables() {
  const [tables, setTables] = useState([]);
  const [f, setF] = useState({ table_number: "", capacity: "" });

  const load = useCallback(() => { api.get("/reservations/tables").then((r) => setTables(r.data)).catch((e) => toast.error(errMsg(e))); }, []);
  useEffect(load, [load]);

  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post("/reservations/tables", { table_number: Number(f.table_number), capacity: Number(f.capacity) });
      toast.success("Table created"); setF({ table_number: "", capacity: "" }); load();
    } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Restaurant Tables</h1>
      <form onSubmit={add} className="card flex flex-wrap items-end gap-2">
        <input className="input !w-36" type="number" min="1" placeholder="Table number" required value={f.table_number} onChange={(e) => setF({ ...f, table_number: e.target.value })} />
        <input className="input !w-36" type="number" min="1" placeholder="Seats" required value={f.capacity} onChange={(e) => setF({ ...f, capacity: e.target.value })} />
        <button className="btn">Add table</button>
      </form>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {tables.map((t) => (
          <div key={t.id} className="card"><p className="font-semibold">Table {t.table_number}</p><p className="text-sm text-stone-500">{t.capacity} seats</p>
            <p className={`text-xs ${t.is_available ? "text-green-600" : "text-red-600"}`}>{t.is_available ? "Active" : "Inactive"}</p></div>
        ))}
      </div>
    </div>
  );
}
