import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { LiveProvider } from './context/LiveContext';
import Layout from './components/Layout';
import { Loading } from './components/ui';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Devices from './pages/Devices';
import DeviceDetail from './pages/DeviceDetail';
import Alerts from './pages/Alerts';
import AlertDetail from './pages/AlertDetail';
import AlertRules from './pages/AlertRules';
import Maintenance from './pages/Maintenance';
import Notifications from './pages/Notifications';
import Users from './pages/Users';
import Sites from './pages/Sites';
import Organizations from './pages/Organizations';

function Protected({ roles, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected><LiveProvider><Layout /></LiveProvider></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="devices" element={<Devices />} />
        <Route path="devices/:id" element={<DeviceDetail />} />
        <Route path="alerts" element={<Alerts />} />
        <Route path="alerts/:id" element={<AlertDetail />} />
        <Route path="maintenance" element={<Maintenance />} />
        <Route path="rules" element={<Protected roles={['Admin', 'Operator']}><AlertRules /></Protected>} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="users" element={<Protected roles={['Admin']}><Users /></Protected>} />
        <Route path="sites" element={<Protected roles={['Admin']}><Sites /></Protected>} />
        <Route path="organizations" element={<Protected roles={['Admin']}><Organizations /></Protected>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
