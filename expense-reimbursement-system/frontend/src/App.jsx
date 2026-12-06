import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";
import CreateExpense from "./pages/CreateExpense";
import ExpenseDetails from "./pages/ExpenseDetails";
import PaymentSuccess from "./pages/PaymentSuccess";

import Navbar from "./components/Navbar";
import Reports from "./pages/Reports";
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* Dashboard */}

        <Route
          path="/dashboard"
          element={
            <>
              <Navbar />
              <Dashboard />
            </>
          }
        />

        {/* Expenses */}

        <Route
          path="/expenses"
          element={
            <>
              <Navbar />
              <Expenses />
            </>
          }
        />

        {/* Create Expense */}

        <Route
          path="/expenses/create"
          element={
            <>
              <Navbar />
              <CreateExpense />
            </>
          }
        />

        {/* Expense Details */}

        <Route
          path="/expenses/:expenseId"
          element={
            <>
              <Navbar />
              <ExpenseDetails />
            </>
          }
        />

        {/* Payment Success */}

        <Route
          path="/payment-success"
          element={
            <>
              <Navbar />
              <PaymentSuccess />
            </>
          }
        />

        {/* Default */}

        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

        {/* Unknown Route */}

        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />
        <Route
  path="/reports"
  element={
    <>
      <Navbar />
      <Reports />
    </>
  }
/>

      </Routes>
    </BrowserRouter>
  );
}

export default App;