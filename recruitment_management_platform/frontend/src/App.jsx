import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute from './components/ProtectedRoute'

// Admin Pages
import AdminDashboard from './pages/AdminDashboard'
import AdminUsers from './pages/AdminUsers'
import AdminJobs from './pages/AdminJobs'

// Candidate Pages
import CandidateDashboard from './pages/CandidateDashboard'
import BrowseJobs from './pages/BrowseJobs'
import MyApplications from './pages/MyApplications'
import MyInterviews from './pages/MyInterviews'
import MyNotifications from './pages/MyNotifications'

// Recruiter Pages
import RecruiterDashboard from './pages/RecruiterDashboard'
import CreateJob from './pages/CreateJob'
import MyJobs from './pages/MyJobs'
import RecruiterApplications from './pages/RecruiterApplications'
import RecruiterInterviews from './pages/RecruiterInterviews'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRole="Admin" />}>
            <Route
              path="/admin"
              element={<DashboardLayout role="Admin" />}
            >
              <Route
                path="dashboard"
                element={<AdminDashboard />}
              />

              <Route
                path="users"
                element={<AdminUsers />}
              />

              <Route
                path="jobs"
                element={<AdminJobs />}
              />
            </Route>
          </Route>

          {/* Recruiter Routes */}
          <Route element={<ProtectedRoute allowedRole="Recruiter" />}>
            <Route
              path="/recruiter"
              element={<DashboardLayout role="Recruiter" />}
            >
              <Route
                path="dashboard"
                element={<RecruiterDashboard />}
              />

              <Route
                path="create-job"
                element={<CreateJob />}
              />

              <Route
                path="jobs"
                element={<MyJobs />}
              />

              <Route
                path="applications"
                element={<RecruiterApplications />}
              />

              <Route
                path="interviews"
                element={<RecruiterInterviews />}
              />
            </Route>
          </Route>

          {/* Candidate Routes */}
          <Route element={<ProtectedRoute allowedRole="Candidate" />}>
            <Route
              path="/candidate"
              element={<DashboardLayout role="Candidate" />}
            >
              <Route
                path="dashboard"
                element={<CandidateDashboard />}
              />

              <Route
                path="jobs"
                element={<BrowseJobs />}
              />

              <Route
                path="applications"
                element={<MyApplications />}
              />

              <Route
                path="interviews"
                element={<MyInterviews />}
              />

              <Route
                path="notifications"
                element={<MyNotifications />}
              />
            </Route>
          </Route>

          {/* Default Route */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App