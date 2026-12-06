
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardLayout from './layouts/DashboardLayout'

import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/AdminDashboard'
import AdminDoctors from './pages/AdminDoctors'
import AdminAppointments from './pages/AdminAppointments'
import AdminMedicalRecords from './pages/AdminMedicalRecords'
import AdminNotifications from './pages/AdminNotifications'
import AdminCustomers from './pages/AdminCustomers'
import DoctorDashboard from './pages/DoctorDashboard'
import DoctorMedicalRecords from './pages/DoctorMedicalRecords'
import PatientDashboard from './pages/PatientDashboard'
import BookAppointment from './pages/BookAppointment'
import MyAppointments from './pages/MyAppointments'
import MyMedicalRecords from './pages/MyMedicalRecords'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/doctors" element={<AdminDoctors />} />
              <Route path="/admin/customers" element={<AdminCustomers />} />
              <Route path="/admin/appointments" element={<AdminAppointments />} />
              <Route path="/admin/medical-records" element={<AdminMedicalRecords />} />
              <Route path="/admin/notifications" element={<AdminNotifications />} />
            </Route>
          </Route>

          {/* Doctor Routes */}
          <Route element={<ProtectedRoute allowedRoles={['Doctor']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/doctor" element={<DoctorDashboard />} />
              <Route path="/doctor/medical-records" element={<DoctorMedicalRecords />} />
            </Route>
          </Route>

          {/* Patient Routes */}
          <Route element={<ProtectedRoute allowedRoles={['Patient']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/patient" element={<PatientDashboard />} />
              <Route path="/patient/book-appointment" element={<BookAppointment />} />
              <Route path="/patient/my-appointments" element={<MyAppointments />} />
              <Route path="/patient/medical-records" element={<MyMedicalRecords />} />
            </Route>
          </Route>

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
