import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast, getErrorMessage } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import StatCard from "../components/StatCard.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const { show } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard/summary")
      .then((res) => setData(res.data))
      .catch((err) => show(getErrorMessage(err), "error"))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner />
      </div>
    );
  }

  if (!data) return null;

  const stats = [
    { label: "Members", value: data.total_members },
    { label: "Active Memberships", value: data.active_memberships },
    { label: "Trainers", value: data.total_trainers },
    { label: "Classes", value: data.total_classes },
    { label: "Bookings", value: data.total_bookings },
    { label: "Check-ins", value: data.total_attendance },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-ink2">
          Welcome back, {user?.name?.split(" ")[0]}. Here's the live board
          {user?.role === "super_admin" ? " across every studio." : " for your studio."}
        </p>
      </div>

      <div className="card p-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6">
          {stats.map((s, i) => (
            <StatCard key={s.label} label={s.label} value={s.value} index={i + 1} />
          ))}
        </div>
      </div>

      <div className="card p-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="text-[0.65rem] font-mono uppercase tracking-widest text-ink2 mb-2">
            07 &nbsp;Monthly Revenue
          </div>
          <div className="scoreboard-num text-5xl text-ink">
            ₹{data.monthly_revenue.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="badge bg-sage-soft text-sage border-sage">
          Paid payments this cycle
        </div>
      </div>
    </div>
  );
}
