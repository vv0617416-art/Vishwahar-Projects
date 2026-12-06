import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/dashboard/Dashboard";

import ProtectedRoute from "./routes/ProtectedRoute";

// Property Pages
import PropertyList from "./pages/property/PropertyList";
import CreateProperty from "./pages/property/CreateProperty";
import EditProperty from "./pages/property/EditProperty";
import PropertyImages from "./pages/property/PropertyImages";

// Application Pages
import ApplicationList from "./pages/application/ApplicationList";
import CreateApplication from "./pages/application/CreateApplication";
// Lease Pages
import LeaseList from "./pages/lease/LeaseList";
import CreateLease from "./pages/lease/CreateLease";
import LeaseDetails from "./pages/lease/LeaseDetails";
import RenewLease from "./pages/lease/RenewLease";
// Payment Pages
import PaymentList from "./pages/payment/PaymentList";
import CreatePayment from "./pages/payment/CreatePayment";
import PaymentSuccess from "./pages/payment/PaymentSuccess";
import ConfirmPayment from "./pages/payment/ConfirmPayment";
import RefundPayment from "./pages/payment/RefundPayment";
import StaffList from "./pages/maintenanceStaff/StaffList";
import CreateStaff from "./pages/maintenanceStaff/CreateStaff";
import EditStaff from "./pages/maintenanceStaff/EditStaff";
import StaffDetails from "./pages/maintenanceStaff/StaffDetails";
import RequestList from "./pages/maintenanceRequest/RequestList";
import CreateRequest from "./pages/maintenanceRequest/CreateRequest";
import AssignStaff from "./pages/maintenanceRequest/AssignStaff";
import UpdateStatus from "./pages/maintenanceRequest/UpdateStatus";
import MyRequests from "./pages/maintenanceRequest/MyRequests";
import PaymentReport from "./pages/reports/PaymentReport";
import LeaseReport from "./pages/reports/LeaseReport";
import MaintenanceReport from "./pages/reports/MaintenanceReport";
import PropertyReport from "./pages/reports/PropertyReport";
import TenantReport from "./pages/reports/TenantReport";

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* Authentication */}

        <Route path="/" element={<Login />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* Dashboard */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Properties */}

        <Route
          path="/properties"
          element={
            <ProtectedRoute>
              <PropertyList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/properties/create"
          element={
            <ProtectedRoute>
              <CreateProperty />
            </ProtectedRoute>
          }
        />

        <Route
          path="/properties/edit/:id"
          element={
            <ProtectedRoute>
              <EditProperty />
            </ProtectedRoute>
          }
        />

        <Route
          path="/properties/:id/images"
          element={
            <ProtectedRoute>
              <PropertyImages />
            </ProtectedRoute>
          }
        />

        {/* Rental Applications */}

        <Route
          path="/applications"
          element={
            <ProtectedRoute>
              <ApplicationList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/applications/create"
          element={
            <ProtectedRoute>
              <CreateApplication />
            </ProtectedRoute>
          }
        />

        {/* Lease Management */}

        <Route
          path="/leases"
          element={
            <ProtectedRoute>
              <LeaseList />
            </ProtectedRoute>
      }
       />

         <Route
            path="/leases/create"
            element={
            <ProtectedRoute>
              <CreateLease />
           </ProtectedRoute>
      }
      />

          <Route
            path="/leases/:id"
            element={
           <ProtectedRoute>
             <LeaseDetails />
          </ProtectedRoute>
      }
       />
       <Route
          path="/leases/:id/renew"
         element={
    <ProtectedRoute>
      <RenewLease />
    </ProtectedRoute>
       }
        />
        {/* Payment Management */}

<Route
  path="/payments"
  element={
    <ProtectedRoute>
      <PaymentList />
    </ProtectedRoute>
  }
/>

<Route
  path="/payments/create"
  element={
    <ProtectedRoute>
      <CreatePayment />
    </ProtectedRoute>
  }
/>

<Route
  path="/payments/success"
  element={
    <ProtectedRoute>
      <PaymentSuccess />
    </ProtectedRoute>
  }
/>
<Route
  path="/payments/confirm"
  element={
    <ProtectedRoute>
      <ConfirmPayment />
    </ProtectedRoute>
  }
/>
<Route
  path="/payments/refund"
  element={
    <ProtectedRoute>
      <RefundPayment />
    </ProtectedRoute>
  }
/>
<Route
  path="/maintenance-staff"
  element={
    <ProtectedRoute>
      <StaffList />
    </ProtectedRoute>
  }
/>

<Route
  path="/maintenance-staff/create"
  element={
    <ProtectedRoute>
      <CreateStaff />
    </ProtectedRoute>
  }
/>

<Route
  path="/maintenance-staff/edit/:id"
  element={
    <ProtectedRoute>
      <EditStaff />
    </ProtectedRoute>
  }
/>

<Route
  path="/maintenance-staff/:id"
  element={
    <ProtectedRoute>
      <StaffDetails />
    </ProtectedRoute>
  }
/>
<Route
  path="/maintenance-requests"
  element={
    <ProtectedRoute>
      <RequestList />
    </ProtectedRoute>
  }
/>

<Route
  path="/maintenance-requests/create"
  element={
    <ProtectedRoute>
      <CreateRequest />
    </ProtectedRoute>
  }
/>

<Route
  path="/maintenance-requests/:id/assign"
  element={
    <ProtectedRoute>
      <AssignStaff />
    </ProtectedRoute>
  }
/>

<Route
  path="/maintenance-requests/:id/status"
  element={
    <ProtectedRoute>
      <UpdateStatus />
    </ProtectedRoute>
  }
/>

<Route
  path="/maintenance-requests/my"
  element={
    <ProtectedRoute>
      <MyRequests />
    </ProtectedRoute>
  }
/>
<Route
  path="/reports/payments"
  element={
    <ProtectedRoute>
      <PaymentReport />
    </ProtectedRoute>
  }
/>

<Route
  path="/reports/leases"
  element={
    <ProtectedRoute>
      <LeaseReport />
    </ProtectedRoute>
  }
/>

<Route
  path="/reports/maintenance"
  element={
    <ProtectedRoute>
      <MaintenanceReport />
    </ProtectedRoute>
  }
/>

<Route
  path="/reports/properties"
  element={
    <ProtectedRoute>
      <PropertyReport />
    </ProtectedRoute>
  }
/>

<Route
  path="/reports/tenants"
  element={
    <ProtectedRoute>
      <TenantReport />
    </ProtectedRoute>
  }
/>
<Route
  path="/maintenance"
  element={
    <ProtectedRoute>
      <RequestList />
    </ProtectedRoute>
  }
/>



      </Routes>

    </BrowserRouter>
  );
}

export default App;