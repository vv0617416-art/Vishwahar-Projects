import { useEffect, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

function ManagerDashboard() {
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [ordersRes, invRes, empRes] = await Promise.all([
        API.get("/order/all", { headers }),
        API.get("/inventory/all", { headers }),
        API.get("/employee/all", { headers }),
      ]);
      setOrders(ordersRes.data);
      setInventory(invRes.data);
      setEmployees(empRes.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      await API.put(
        `/order/${orderId}/status`,
        { order_status: status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchData();
    } catch (err) {
      const msg = err?.response?.data?.detail || "Failed to update";
      alert(msg);
    }
  };

  const todayOrders = orders.filter((o) => {
    const today = new Date().toDateString();
    return new Date(o.created_at).toDateString() === today;
  });

  const lowStock = inventory.filter((i) => i.quantity <= i.minimum_stock);
  const totalRevenue = orders
    .filter((o) => o.payment_status === "paid")
    .reduce((sum, o) => sum + o.total_amount, 0);

  return (
    <>
      <Navbar />
      <div className="bg-gray-50 min-h-screen p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">Branch Manager Dashboard</h1>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <p className="text-gray-500 text-sm">Today's Orders</p>
              <p className="text-3xl font-bold text-blue-600">{todayOrders.length}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <p className="text-gray-500 text-sm">Total Revenue</p>
              <p className="text-3xl font-bold text-green-600">₹{totalRevenue.toFixed(0)}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <p className="text-gray-500 text-sm">Employees</p>
              <p className="text-3xl font-bold text-purple-600">{employees.length}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <p className="text-gray-500 text-sm">Low Stock</p>
              <p className="text-3xl font-bold text-red-500">{lowStock.length}</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-3 mb-8">
            {[
              { label: "Manage Menu", path: "/menu", color: "bg-blue-600" },
              { label: "View Inventory", path: "/inventory", color: "bg-orange-600" },
              { label: "Manage Employees", path: "/employees", color: "bg-purple-600" },
              { label: "View All Orders", path: "/my-orders", color: "bg-green-600" },
            ].map((btn) => (
              <button
                key={btn.path}
                onClick={() => (window.location.href = btn.path)}
                className={`${btn.color} text-white px-5 py-2 rounded-lg hover:opacity-90 transition`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-6">
            {/* Recent Orders */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Recent Orders</h2>
              {loading ? (
                <p className="text-gray-400">Loading...</p>
              ) : orders.length === 0 ? (
                <p className="text-gray-400 text-sm">No orders yet</p>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 6).map((order) => (
                    <div key={order.id} className="flex justify-between items-center border-b border-gray-50 pb-2">
                      <div>
                        <span className="font-medium">Order #{order.id}</span>
                        <span className="ml-2 text-xs text-gray-400">{order.order_status}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-green-600 font-bold text-sm">₹{order.total_amount}</span>
                        <select
                          value={order.order_status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          className="text-xs border border-gray-200 rounded p-1"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="preparing">Preparing</option>
                          <option value="ready">Ready</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Inventory Status */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Inventory Status</h2>
              {lowStock.length === 0 ? (
                <p className="text-green-600 text-sm">All stock levels are healthy ✓</p>
              ) : (
                <div className="space-y-2">
                  {lowStock.map((item) => (
                    <div key={item.id} className="flex justify-between items-center bg-red-50 border border-red-100 rounded-lg p-3">
                      <span className="font-medium">{item.item_name}</span>
                      <span className="text-red-600 text-sm">
                        {item.quantity} left (min: {item.minimum_stock})
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {inventory.filter((i) => i.quantity > i.minimum_stock).slice(0, 3).map((item) => (
                <div key={item.id} className="flex justify-between items-center border-b border-gray-50 py-2 text-sm">
                  <span className="text-gray-700">{item.item_name}</span>
                  <span className="text-green-600">{item.quantity} in stock</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ManagerDashboard;
