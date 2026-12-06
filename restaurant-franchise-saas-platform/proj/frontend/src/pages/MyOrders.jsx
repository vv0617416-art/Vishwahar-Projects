import { useEffect, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");
  let role = "";
  if (token) {
    try {
      role = JSON.parse(atob(token.split(".")[1])).role;
    } catch (e) {}
  }

  const isCustomer = role === "customer";
  const isStaff = ["employee", "branch_manager", "franchise_owner"].includes(role);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const endpoint = isCustomer ? "/order/my-orders" : "/order/all";
      const res = await API.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data);
    } catch (err) {
      console.log(err);
      alert("Failed to load orders");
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
      alert("Order status updated!");
      fetchOrders();
    } catch (err) {
      const msg = err?.response?.data?.detail || "Failed to update status";
      alert(msg);
    }
  };

  const statusColor = (status) => {
    const map = {
      pending: "bg-yellow-100 text-yellow-800",
      confirmed: "bg-blue-100 text-blue-800",
      preparing: "bg-orange-100 text-orange-800",
      ready: "bg-green-100 text-green-800",
      completed: "bg-gray-100 text-gray-700",
      cancelled: "bg-red-100 text-red-800",
    };
    return map[status] || "bg-gray-100 text-gray-700";
  };

  return (
    <>
      <Navbar />
      <div className="p-8 bg-gray-50 min-h-screen">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">
              {isCustomer ? "My Orders" : "All Orders"}
            </h1>
            {isCustomer && (
              <button
                onClick={() => (window.location.href = "/customer-menu")}
                className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                ← Back to Menu
              </button>
            )}
          </div>

          {loading ? (
            <div className="bg-white p-8 rounded-xl shadow text-center text-gray-500">
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white p-8 rounded-xl shadow text-center text-gray-500">
              No orders found.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-lg font-bold text-gray-800">Order #{order.id}</h2>
                      <p className="text-sm text-gray-500 mt-1">
                        {order.created_at
                          ? new Date(order.created_at).toLocaleString()
                          : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-green-600">₹{order.total_amount}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3 text-sm">
                    <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full">
                      Branch #{order.branch_id}
                    </span>
                    <span className={`px-3 py-1 rounded-full font-medium ${order.payment_status === "paid" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      Payment: {order.payment_status}
                    </span>
                    <span className={`px-3 py-1 rounded-full font-medium ${statusColor(order.order_status)}`}>
                      {order.order_status}
                    </span>
                  </div>

                  {isStaff && (
                    <div className="mt-4">
                      <label className="text-sm text-gray-600 block mb-1">Update Status:</label>
                      <select
                        className="border border-gray-300 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        value={order.order_status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="preparing">Preparing</option>
                        <option value="ready">Ready</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default MyOrders;
