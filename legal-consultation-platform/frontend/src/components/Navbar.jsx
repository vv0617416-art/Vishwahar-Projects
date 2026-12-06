import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {

  const navigate = useNavigate();

  const token =
    localStorage.getItem("token");

  const payload = token
    ? JSON.parse(
        atob(
          token.split(".")[1]
        )
      )
    : null;

  const role =
    payload?.role;

  const logout = () => {

    localStorage.removeItem(
      "token"
    );

    navigate("/");
  };

  return (
    <nav className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">

      <h1 className="text-2xl font-bold">
        Legal SaaS
      </h1>

      <div className="flex gap-6 items-center">

        {role === "client" && (
          <>
            <Link to="/client">
              Dashboard
            </Link>

            <Link to="/consultations">
              Consultations
            </Link>

            <Link to="/cases">
              Cases
            </Link>

            <Link to="/documents">
              Documents
            </Link>

            <Link to="/invoices">
              Invoices
            </Link>

            <Link to="/book-consultation">
              Book Consultation
            </Link>
          </>
        )}

        {role === "lawyer" && (
          <>
            <Link to="/lawyer">
              Dashboard
            </Link>

            <Link to="/consultations">
              Consultations
            </Link>

            <Link to="/cases">
              Cases
            </Link>

            <Link to="/documents">
              Documents
            </Link>

            <Link to="/invoices">
              Invoices
            </Link>

            <Link to="/create-case">
              Create Case
            </Link>

            <Link to="/create-invoice">
              Create Invoice
            </Link>
          </>
        )}

        {role === "admin" && (
          <>
            <Link to="/admin">
              Dashboard
            </Link>

            <Link to="/admin/users">
              Users
            </Link>

            <Link to="/admin/cases">
              Admin Cases
            </Link>

            <Link to="/admin/payments">
              Admin Payments
            </Link>
          </>
        )}

        <button
          onClick={logout}
          className="bg-red-500 px-4 py-2 rounded"
        >
          Logout
        </button>

      </div>

    </nav>
  );
}