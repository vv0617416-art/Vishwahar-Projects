import { useEffect, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

function EmployeeDashboard() {
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, invRes] = await Promise.all([
        API.get("/order/all", { headers: { Authorization: `Bearer ${token}` } }),
        API.get("/inventory/all", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setOrders(ordersRes.data);
      setInventory(invRes.data);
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

  const activeOrders = orders.filter((o) =>
    ["pending", "confirmed", "preparing", "ready"].includes(o.order_status)
  );
  const lowStock = inventory.filter((i) => i.quantity <= i.minimum_stock);

  return (
    <>
      <Navbar />
      <div className="bg-gray-50 min-h-screen p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-8">Employee Dashboard</h1>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <p className="text-gray-500 text-sm">Active Orders</p>
              <p className="text-3xl font-bold text-blue-600">{activeOrders.length}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <p className="text-gray-500 text-sm">Total Orders Today</p>
              <p className="text-3xl font-bold text-green-600">{orders.length}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <p className="text-gray-500 text-sm">Low Stock Items</p>
              <p className="text-3xl font-bold text-red-500">{lowStock.length}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {/* Active Orders */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-gray-800">Active Orders</h2>
                <button
                  onClick={() => (window.location.href = "/my-orders")}
                  className="text-blue-600 text-sm hover:underline"
                >
                  View All →
                </button>
              </div>
              {loading ? (
                <p className="text-gray-400">Loading...</p>
              ) : activeOrders.length === 0 ? (
                <p className="text-gray-400 text-sm">No active orders</p>
              ) : (
                <div className="space-y-3">
                  {activeOrders.slice(0, 5).map((order) => (
                    <div key={order.id} className="border border-gray-100 rounded-lg p-3">
                      <div className="flex justify-between">
                        <span className="font-medium">Order #{order.id}</span>
                        <span className="text-green-600 font-bold">₹{order.total_amount}</span>
                      </div>
                      <div className="mt-2">
                        <select
                          value={order.order_status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          className="text-sm border border-gray-200 rounded p-1 w-full"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="preparing">Preparing</option>
                          <option value="ready">Ready</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Low Stock Alerts */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-gray-800">Low Stock Alerts</h2>
                <button
                  onClick={() => (window.location.href = "/inventory")}
                  className="text-blue-600 text-sm hover:underline"
                >
                  View Inventory →
                </button>
              </div>
              {lowStock.length === 0 ? (
                <p className="text-gray-400 text-sm">All stock levels are healthy ✓</p>
              ) : (
                <div className="space-y-2">
                  {lowStock.map((item) => (
                    <div key={item.id} className="flex justify-between items-center border border-red-100 bg-red-50 rounded-lg p-3">
                      <span className="font-medium text-gray-800">{item.item_name}</span>
                      <span className="text-red-600 text-sm font-bold">
                        {item.quantity} / {item.minimum_stock} min
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default EmployeeDashboard;
