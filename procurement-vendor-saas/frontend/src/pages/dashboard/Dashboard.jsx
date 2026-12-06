
import { useEffect, useState } from "react";
import {
  Building2,
  FileText,
  ClipboardCheck,
  ShoppingCart,
  Bell,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";

import { getDashboardAnalytics } from "../../api/dashboard";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";

const adminCards = [
  {
    key: "total_rfqs",
    title: "Total RFQs",
    icon: FileText,
    color: "bg-blue-100 text-blue-700",
  },
  {
    key: "published_rfqs",
    title: "Published RFQs",
    icon: ClipboardCheck,
    color: "bg-indigo-100 text-indigo-700",
  },
  {
    key: "total_quotations",
    title: "Total Quotations",
    icon: FileText,
    color: "bg-violet-100 text-violet-700",
  },
  {
    key: "total_vendors",
    title: "Total Vendors",
    icon: Building2,
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    key: "total_purchase_orders",
    title: "Purchase Orders",
    icon: ShoppingCart,
    color: "bg-orange-100 text-orange-700",
  },
  {
    key: "pending_approvals",
    title: "Pending Approvals",
    icon: Clock,
    color: "bg-amber-100 text-amber-700",
  },
  {
    key: "approved_orders",
    title: "Approved Orders",
    icon: CheckCircle,
    color: "bg-green-100 text-green-700",
  },
  {
    key: "total_purchase_order_value",
    title: "Purchase Order Value",
    icon: ShoppingCart,
    color: "bg-cyan-100 text-cyan-700",
    currency: true,
  },
];

function formatValue(value, currency = false) {
  if (value === null || value === undefined) return "—";

  if (currency) {
    const amount = Number(value);

    if (!Number.isFinite(amount)) return String(value);

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  }

  return new Intl.NumberFormat("en-IN").format(Number(value));
}

function getStatusColor(status) {
  const value = String(status || "").toUpperCase();

  if (["APPROVED", "RECOMMENDED", "VERIFIED"].includes(value)) {
    return "bg-green-100 text-green-700";
  }

  if (["REJECTED", "CANCELLED"].includes(value)) {
    return "bg-red-100 text-red-700";
  }

  return "bg-amber-100 text-amber-700";
}

export default function Dashboard() {
  const { user } = useAuth();

  const role = String(user?.role || "").toLowerCase();
  const isVendor = role === "vendor";

  const [analytics, setAnalytics] = useState(null);
  const [vendorData, setVendorData] = useState({
    rfqs: [],
    quotations: [],
    purchaseOrders: [],
    notifications: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadVendorDashboard() {
    setLoading(true);
    setError("");

    try {
      // Each request is independent. A restricted endpoint
      // will not prevent other dashboard data from loading.
      const results = await Promise.allSettled([
        api.get("/rfqs/"),
        api.get("/purchase-orders/"),
        api.get("/notifications/"),
        api.get("/rfqs/4/quotations/mine"),
      ]);

      const [rfqResult, poResult, notificationResult, quotationResult] =
        results;

      setVendorData({
        rfqs:
          rfqResult.status === "fulfilled" &&
          Array.isArray(rfqResult.value.data)
            ? rfqResult.value.data
            : [],

        purchaseOrders:
          poResult.status === "fulfilled" &&
          Array.isArray(poResult.value.data)
            ? poResult.value.data
            : [],

        notifications:
          notificationResult.status === "fulfilled" &&
          Array.isArray(notificationResult.value.data)
            ? notificationResult.value.data
            : [],

        quotations:
          quotationResult.status === "fulfilled"
            ? Array.isArray(quotationResult.value.data)
              ? quotationResult.value.data
              : quotationResult.value.data?.quotations || []
            : [],
      });

      const anySucceeded = results.some(
        (result) => result.status === "fulfilled"
      );

      if (!anySucceeded) {
        setError("Unable to load vendor dashboard data.");
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load vendor dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadAdminDashboard() {
    setLoading(true);
    setError("");

    try {
      const data = await getDashboardAnalytics();
      setAnalytics(data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load dashboard analytics."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadDashboard() {
    if (isVendor) {
      await loadVendorDashboard();
    } else {
      await loadAdminDashboard();
    }
  }

  useEffect(() => {
    loadDashboard();
  }, [role]);

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <RefreshCw
          size={32}
          className="animate-spin text-blue-600"
        />
      </div>
    );
  }

  if (error && !isVendor) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-1 text-red-600" size={22} />

          <div className="flex-1">
            <h2 className="font-semibold text-slate-900">
              Dashboard could not be loaded
            </h2>

            <p className="mt-1 text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={loadDashboard}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isVendor) {
    const approvedOrders = vendorData.purchaseOrders.filter(
      (order) =>
        String(order.status || "").toUpperCase() === "APPROVED"
    );

    const pendingOrders = vendorData.purchaseOrders.filter(
      (order) =>
        String(order.status || "").toUpperCase() ===
        "PENDING_APPROVAL"
    );

    const vendorCards = [
      {
        title: "Available RFQs",
        value: vendorData.rfqs.filter(
          (rfq) =>
            String(rfq.status || "").toUpperCase() === "PUBLISHED"
        ).length,
        icon: FileText,
        color: "bg-blue-100 text-blue-700",
      },
      {
        title: "My Quotations",
        value: vendorData.quotations.length,
        icon: ClipboardCheck,
        color: "bg-violet-100 text-violet-700",
      },
      {
        title: "Approved Orders",
        value: approvedOrders.length,
        icon: CheckCircle,
        color: "bg-green-100 text-green-700",
      },
      {
        title: "Pending Orders",
        value: pendingOrders.length,
        icon: Clock,
        color: "bg-amber-100 text-amber-700",
      },
      {
        title: "Notifications",
        value: vendorData.notifications.length,
        icon: Bell,
        color: "bg-indigo-100 text-indigo-700",
      },
    ];

    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Vendor Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Welcome, {user?.email || "Vendor"}. Track your quotations
              and purchase orders here.
            </p>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Some dashboard information could not be loaded. Check the
            relevant API permissions and try Refresh.
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {vendorCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <div className={`rounded-lg p-2.5 ${card.color}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <p className="mt-4 text-2xl font-bold text-slate-900">
                  {card.value}
                </p>
              </div>
            );
          })}
        </div>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="font-semibold text-slate-900">
              My Purchase Orders
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Purchase orders available to your account.
            </p>
          </div>

          {vendorData.purchaseOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No purchase orders are available.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50">
                  <tr className="text-left text-slate-600">
                    <th className="px-4 py-3">PO Number</th>
                    <th className="px-4 py-3">RFQ ID</th>
                    <th className="px-4 py-3">Grand Total</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {vendorData.purchaseOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-4 py-3 font-medium">
                        {order.po_number}
                      </td>

                      <td className="px-4 py-3">{order.rfq_id}</td>

                      <td className="px-4 py-3 font-semibold">
                        {formatValue(order.grand_total, true)}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusColor(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">
            Recent Notifications
          </h2>

          {vendorData.notifications.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              No notifications available.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {vendorData.notifications.slice(0, 5).map((item, index) => (
                <div
                  key={item.id ?? index}
                  className="flex gap-3 rounded-lg bg-slate-50 p-3"
                >
                  <Bell
                    size={18}
                    className="mt-1 shrink-0 text-blue-600"
                  />

                  <div>
                    <p className="font-medium text-slate-800">
                      {item.title || item.subject || "Notification"}
                    </p>

                    <p className="mt-1 text-sm text-slate-600">
                      {item.message || item.body || item.content || ""}
                    </p>

                    {item.created_at && (
                      <p className="mt-1 text-xs text-slate-400">
                        {new Date(item.created_at).toLocaleString("en-IN")}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Procurement Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Overview of RFQs, vendors, quotations and purchase orders.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {adminCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.key}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {card.title}
                </p>

                <div className={`rounded-lg p-2.5 ${card.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-4 break-words text-2xl font-bold text-slate-900">
                {formatValue(analytics?.[card.key], card.currency)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
