
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Activity,
  UserPlus,
  ArrowRight,
  RefreshCw,
  Building2,
} from "lucide-react";
import { toast } from "react-toastify";
import { getCustomers } from "../api/customers";
import { getActivities } from "../api/activities";

export default function Dashboard() {
  const [customers, setCustomers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);

    try {
      const customerData = await getCustomers();
      setCustomers(Array.isArray(customerData) ? customerData : []);

      // Activities endpoint requires a customer_id.
      const activityData =
        customerData.length > 0
          ? await getActivities(customerData[0].id)
          : [];

      setActivities(Array.isArray(activityData) ? activityData : []);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const activeCustomers = customers.filter(
    (customer) => customer.status === "active"
  ).length;

  const stats = [
    {
      title: "Total Customers",
      value: customers.length,
      icon: Users,
      color: "bg-blue-100 text-blue-700",
    },
    {
      title: "Active Customers",
      value: activeCustomers,
      icon: Building2,
      color: "bg-emerald-100 text-emerald-700",
    },
    {
      title: "Activities Loaded",
      value: activities.length,
      icon: Activity,
      color: "bg-violet-100 text-violet-700",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">
              CRM Dashboard
            </h1>
            <p className="mt-2 text-slate-500">
              Manage your customers and track their activities.
            </p>
          </div>

          <button
            onClick={loadDashboard}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="font-medium text-slate-500">{stat.title}</p>
                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={22} />
                  </div>
                </div>

                <p className="mt-5 text-3xl font-bold text-slate-800">
                  {loading ? "—" : stat.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                Recent Customers
              </h2>
              <Link
                to="/customers"
                className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View all <ArrowRight size={16} />
              </Link>
            </div>

            {loading ? (
              <p className="py-8 text-center text-slate-500">
                Loading customers...
              </p>
            ) : customers.length === 0 ? (
              <p className="py-8 text-center text-slate-500">
                No customers found. Create your first customer.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-sm text-slate-500">
                      <th className="pb-3 pr-4 font-medium">Customer</th>
                      <th className="pb-3 pr-4 font-medium">Company</th>
                      <th className="pb-3 font-medium">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {customers.slice(0, 5).map((customer) => (
                      <tr
                        key={customer.id}
                        className="border-b border-slate-100 last:border-0"
                      >
                        <td className="py-4 pr-4">
                          <p className="font-semibold text-slate-800">
                            {customer.name}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {customer.email}
                          </p>
                        </td>

                        <td className="py-4 pr-4 text-sm text-slate-600">
                          {customer.company || "—"}
                        </td>

                        <td className="py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              customer.status === "active"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {customer.status || "Unknown"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-800">
              Quick Actions
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Access your CRM features.
            </p>

            <div className="mt-5 space-y-3">
              <Link
                to="/customers"
                className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-blue-50"
              >
                <span className="flex items-center gap-3">
                  <UserPlus size={20} className="text-blue-600" />
                  <span className="font-medium text-slate-700">
                    Manage Customers
                  </span>
                </span>
                <ArrowRight size={17} className="text-slate-400" />
              </Link>

              <Link
                to="/activities"
                className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:border-violet-300 hover:bg-violet-50"
              >
                <span className="flex items-center gap-3">
                  <Activity size={20} className="text-violet-600" />
                  <span className="font-medium text-slate-700">
                    View Activities
                  </span>
                </span>
                <ArrowRight size={17} className="text-slate-400" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
