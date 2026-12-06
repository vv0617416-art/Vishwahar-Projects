import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import { PrivateRoute, AdminRoute } from "./components/Guards";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Menu from "./pages/Menu";
import MenuDetail from "./pages/MenuDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import Reservations from "./pages/Reservations";
import ReservationCreate from "./pages/ReservationCreate";
import { PaymentSuccess, PaymentCancelled } from "./pages/PaymentResult";
import Dashboard from "./pages/admin/Dashboard";
import AdminMenu from "./pages/admin/AdminMenu";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminReservations from "./pages/admin/AdminReservations";
import AdminTables from "./pages/admin/AdminTables";

export default function App() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Navigate to="/menu" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/menu/:id" element={<MenuDetail />} />

          <Route element={<PrivateRoute />}>
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<OrderDetail />} />
            <Route path="/reservations" element={<Reservations />} />
            <Route path="/reservations/create" element={<ReservationCreate />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />
            <Route path="/payment-cancelled" element={<PaymentCancelled />} />
          </Route>

          <Route element={<AdminRoute />}>
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/menu" element={<AdminMenu />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin/reservations" element={<AdminReservations />} />
            <Route path="/admin/tables" element={<AdminTables />} />
          </Route>

          <Route path="*" element={<p className="p-8 text-center">404 - Page not found</p>} />
        </Routes>
      </main>
    </>
  );
}
