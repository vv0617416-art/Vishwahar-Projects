import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Stylists from './pages/Stylists';
import BookConsultation from './pages/BookConsultation';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import StylistDashboard from './pages/stylist/StylistDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

function AppLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<AppLayout><Home /></AppLayout>} />
          <Route path="/products" element={<AppLayout><Products /></AppLayout>} />
          <Route path="/products/:id" element={<AppLayout><ProductDetail /></AppLayout>} />
          <Route path="/stylists" element={<AppLayout><Stylists /></AppLayout>} />
          <Route path="/book-consultation/:stylistId" element={<AppLayout><BookConsultation /></AppLayout>} />
          <Route path="/customer" element={
            <ProtectedRoute role="customer">
              <AppLayout><CustomerDashboard /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/stylist" element={
            <ProtectedRoute role="stylist">
              <AppLayout><StylistDashboard /></AppLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute role="admin">
              <AppLayout><AdminDashboard /></AppLayout>
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
