import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WorkspaceProvider } from './context/WorkspaceContext';
import Layout from './components/Layout';
import { LoadingBlock } from './components/ui';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Documents from './pages/Documents';
import DocumentViewer from './pages/DocumentViewer';
import SearchPage from './pages/Search';
import Chat from './pages/Chat';
import Collections from './pages/Collections';
import Members from './pages/Members';
import Workspaces from './pages/Workspaces';
import Notifications from './pages/Notifications';
import AdminUsers from './pages/AdminUsers';

function Protected() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingBlock label="Loading your account…" />;
  if (!user) return <Navigate to="/login" replace />;
  return (
    <WorkspaceProvider>
      <Layout />
    </WorkspaceProvider>
  );
}

function AdminOnly({ children }) {
  const { user } = useAuth();
  return user?.role === 'admin' ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<Protected />}>
          <Route index element={<Dashboard />} />
          <Route path="documents" element={<Documents />} />
          <Route path="documents/:id" element={<DocumentViewer />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="chat" element={<Chat />} />
          <Route path="collections" element={<Collections />} />
          <Route path="members" element={<Members />} />
          <Route path="workspaces" element={<Workspaces />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="admin/users" element={<AdminOnly><AdminUsers /></AdminOnly>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
