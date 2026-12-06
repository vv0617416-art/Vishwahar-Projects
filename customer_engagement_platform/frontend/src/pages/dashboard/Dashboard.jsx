import { useEffect, useState } from "react";
import api from "../../api/axios";
import { toast } from "react-toastify";
import {
  Users,
  BriefcaseBusiness,
  IndianRupee,
  Activity,
  RefreshCw,
} from "lucide-react";

const StatCard = ({ title, value, description, icon: Icon }) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
        <p className="mt-2 text-xs text-slate-500">{description}</p>
      </div>
      <div className="rounded-lg bg-cyan-50 p-3 text-cyan-700">
        <Icon size={22} />
      </div>
    </div>
  </div>
);

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const response = await api.get("/analytics/dashboard");
      setData(response.data);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to load dashboard analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading dashboard...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="mt-3 text-slate-600">
          Dashboard data could not be loaded. Check the API Gateway and sign in again.
        </p>
        <button
          onClick={loadDashboard}
          className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-cyan-700">
              CUSTOMER ENGAGEMENT PLATFORM
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Dashboard
            </h1>
            <p className="mt-2 text-slate-500">
              Overview of your customers, sales and activities.
            </p>
          </div>

          <button
            onClick={loadDashboard}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Customers"
            value={data.customers?.total ?? 0}
            description="Customers in the CRM"
            icon={Users}
          />
          <StatCard
            title="Total Deals"
            value={data.deals?.total ?? 0}
            description="Deals tracked by the sales team"
            icon={BriefcaseBusiness}
          />
          <StatCard
            title="Total Deal Value"
            value={new Intl.NumberFormat("en-IN", {
              style: "currency",
              currency: "INR",
              maximumFractionDigits: 0,
            }).format(data.deals?.total_value ?? 0)}
            description="Combined value of all deals"
            icon={IndianRupee}
          />
          <StatCard
            title="Total Activities"
            value={data.activities?.total ?? 0}
            description="Calls and other interactions"
            icon={Activity}
          />
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Deal stages</h2>
            <p className="mt-1 text-sm text-slate-500">
              Number of deals in each stage
            </p>
            <div className="mt-5 space-y-4">
              {Object.entries(data.deals?.stage_breakdown ?? {}).length === 0 ? (
                <p className="text-sm text-slate-500">No deal data available.</p>
              ) : (
                Object.entries(data.deals.stage_breakdown).map(([stage, count]) => (
                  <div key={stage}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="font-medium text-slate-700">{stage}</span>
                      <span className="text-slate-500">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div
                        className="h-2 rounded-full bg-cyan-600"
                        style={{
                          width: `${Math.min(
                            100,
                            (count / Math.max(data.deals.total, 1)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="mt-6 border-t border-slate-100 pt-4 text-sm">
              <span className="text-slate-500">Won deal value: </span>
              <span className="font-semibold text-slate-900">
                {new Intl.NumberFormat("en-IN", {
                  style: "currency",
                  currency: "INR",
                  maximumFractionDigits: 0,
                }).format(data.deals?.won_value ?? 0)}
              </span>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Activity overview</h2>
            <p className="mt-1 text-sm text-slate-500">
              Activity types and their current statuses
            </p>

            <h3 className="mt-5 text-sm font-semibold text-slate-700">
              By type
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(data.activities?.type_breakdown ?? {}).length === 0 ? (
                <span className="text-sm text-slate-500">No activity types yet.</span>
              ) : (
                Object.entries(data.activities.type_breakdown).map(([type, count]) => (
                  <span
                    key={type}
                    className="rounded-lg bg-cyan-50 px-3 py-2 text-sm text-cyan-800"
                  >
                    {type}: {count}
                  </span>
                ))
              )}
            </div>

            <h3 className="mt-6 text-sm font-semibold text-slate-700">
              By status
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(data.activities?.status_breakdown ?? {}).length === 0 ? (
                <span className="text-sm text-slate-500">No activity statuses yet.</span>
              ) : (
                Object.entries(data.activities.status_breakdown).map(([status, count]) => (
                  <span
                    key={status}
                    className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800"
                  >
                    {status}: {count}
                  </span>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
