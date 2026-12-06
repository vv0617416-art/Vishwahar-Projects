import { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import api, { apiErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  Card,
  PageHeader,
  StatCard,
  LoadingBlock,
  Banner,
  EmptyState,
} from "../components/ui";
import { formatCurrency } from "../utils/format";

const PIE_COLORS = ["#E3A008", "#3B6FE0", "#1F9D6B", "#D64545", "#6B7280"];

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const calls = [api.get("/dashboard"), api.get("/sales-orders")];

        // Only admins/warehouse managers can see products & warehouses —
        // sales executives get a 403 from these, so skip the calls for them.
        if (user?.role === "organization_admin") {
          calls.push(api.get("/products"), api.get("/warehouses"));
        }

        const results = await Promise.all(calls);

        if (!mounted) return;

        setSummary(results[0].data);
        setSalesOrders(results[1].data);
        if (results[2]) setProducts(results[2].data);
        if (results[3]) setWarehouses(results[3].data);
      } catch (err) {
        if (mounted) setError(apiErrorMessage(err, "Couldn't load the dashboard"));
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [user?.role]);

  const stockByWarehouse = useMemo(() => {
    if (!products.length || !warehouses.length) return [];
    const map = new Map(warehouses.map((w) => [w.id, w.warehouse_name]));
    const totals = {};
    products.forEach((p) => {
      const name = map.get(p.warehouse_id) || `Warehouse #${p.warehouse_id}`;
      totals[name] = (totals[name] || 0) + p.stock_quantity;
    });
    return Object.entries(totals).map(([name, stock]) => ({ name, stock }));
  }, [products, warehouses]);

  const topProducts = useMemo(
    () =>
      [...products]
        .sort((a, b) => b.stock_quantity - a.stock_quantity)
        .slice(0, 6)
        .map((p) => ({ name: p.name, stock: p.stock_quantity })),
    [products]
  );

  const orderStatusBreakdown = useMemo(() => {
    const totals = {};
    salesOrders.forEach((o) => {
      totals[o.order_status] = (totals[o.order_status] || 0) + 1;
    });
    return Object.entries(totals).map(([name, value]) => ({ name, value }));
  }, [salesOrders]);

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock_quantity <= p.minimum_stock).slice(0, 6),
    [products]
  );

  if (loading) return <LoadingBlock label="Pulling today's numbers…" />;

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.full_name?.split(" ")[0] || ""}`}
        description="A running summary of stock, orders and revenue across your organization."
      />

      {error && (
        <div className="mb-6">
          <Banner tone="danger">{error}</Banner>
        </div>
      )}

      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total products" value={summary.total_products} />
          <StatCard
            label="Low stock items"
            value={summary.low_stock_products}
            tone={summary.low_stock_products > 0 ? "amber" : "default"}
          />
          <StatCard
            label="Total revenue"
            value={formatCurrency(summary.total_revenue)}
            tone="success"
          />
          <StatCard label="Total suppliers" value={summary.total_suppliers} />

          <StatCard
            label="Pending purchase orders"
            value={summary.pending_purchase_orders}
          />
          <StatCard
            label="Pending sales orders"
            value={summary.pending_sales_orders}
          />
          <StatCard label="Paid payments" value={summary.paid_payments} tone="success" />
          <StatCard
            label="Failed payments"
            value={summary.failed_payments}
            tone={summary.failed_payments > 0 ? "danger" : "default"}
          />
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-4 mb-6">
        <Card className="p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-soft mb-4">
            Sales order status
          </p>
          {orderStatusBreakdown.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={orderStatusBreakdown}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {orderStatusBreakdown.map((entry, i) => (
                    <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12 }}
                />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState title="No sales orders yet" description="Create one to see the breakdown here." />
          )}
        </Card>

        {user?.role === "organization_admin" && (
          <Card className="p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-soft mb-4">
              Warehouse-wise stock
            </p>
            {stockByWarehouse.length ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={stockByWarehouse}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DA" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="stock" fill="#E3A008" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No products yet" description="Add products to a warehouse to see stock here." />
            )}
          </Card>
        )}
      </div>

      {user?.role === "organization_admin" && (
        <div className="grid lg:grid-cols-2 gap-4">
          <Card className="p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-soft mb-4">
              Top stocked products
            </p>
            {topProducts.length ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={topProducts} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DA" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip />
                  <Bar dataKey="stock" fill="#3B6FE0" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState title="No products yet" />
            )}
          </Card>

          <Card className="p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-soft mb-4">
              Needs restocking
            </p>
            {lowStockProducts.length ? (
              <ul className="divide-y divide-line">
                {lowStockProducts.map((p) => (
                  <li key={p.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="text-sm font-medium text-text">{p.name}</p>
                      <p className="text-xs text-text-soft font-mono">{p.sku}</p>
                    </div>
                    <span className="font-mono text-xs text-danger">
                      {p.stock_quantity} / min {p.minimum_stock}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title="Everything's above minimum stock"
                description="No products need restocking right now."
              />
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
