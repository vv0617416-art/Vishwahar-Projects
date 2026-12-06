import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import ClientDashboard from "./pages/ClientDashboard";
import ProtectedRoute from "./routes/ProtectedRoute";
import Register from "./pages/Register";
import LawyerDashboard from "./pages/LawyerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Consultations from "./pages/Consultations";
import Cases from "./pages/Cases";
import Documents from "./pages/Documents";
import Invoices from "./pages/Invoices";
import BookConsultation from "./pages/BookConsultation";
import CreateCase from "./pages/CreateCase";
import CreateInvoice from "./pages/CreateInvoice";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancel from "./pages/PaymentCancel";
import AdminUsers from "./pages/AdminUsers";
import AdminCases from "./pages/AdminCases";
import AdminPayments from "./pages/AdminPayments";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={<Login />}
        />
        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/client"
          element={<ClientDashboard />}
        />
        <Route
  path="/payment-success"
  element={<PaymentSuccess />}
/>

<Route
  path="/payment-cancel"
  element={<PaymentCancel />}
/>
        <Route
          path="/client"
          element={
            <ProtectedRoute>
               <ClientDashboard />
            </ProtectedRoute>
  }
        />
        <Route
           path="/lawyer"
           element={
           <ProtectedRoute>
             <LawyerDashboard />
           </ProtectedRoute>
  }
         />
         <Route
            path="/admin"
            element={
         <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
  }
        />
        <Route
          path="/consultations"
          element={
       <ProtectedRoute>
         <Consultations />
       </ProtectedRoute>
  }
       />

      <Route
        path="/cases"
        element={
      <ProtectedRoute>
        <Cases />
      </ProtectedRoute>
  }
      />

     <Route
       path="/documents"
       element={
    <ProtectedRoute>
      <Documents />
    </ProtectedRoute>
  }
    />

    <Route
      path="/invoices"
      element={
    <ProtectedRoute>
      <Invoices />
    </ProtectedRoute>
  }
    />
    <Route
      path="/book-consultation"
      element={
    <ProtectedRoute>
      <BookConsultation />
    </ProtectedRoute>
  }
    />
    <Route
       path="/create-case"
       element={
    <ProtectedRoute>
      <CreateCase />
    </ProtectedRoute>
  }
    />
    <Route
       path="/create-invoice"
       element={
    <ProtectedRoute>
      <CreateInvoice />
    </ProtectedRoute>
  }
   />
   <Route
  path="/admin/users"
  element={
    <ProtectedRoute>
      <AdminUsers />
    </ProtectedRoute>
  }
    />
    <Route
  path="/admin/cases"
  element={
    <ProtectedRoute>
      <AdminCases />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/payments"
  element={
    <ProtectedRoute>
      <AdminPayments />
    </ProtectedRoute>
  }
/>

      </Routes>
    </BrowserRouter>
  );
}

export default App;