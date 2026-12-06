import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const role = localStorage.getItem("user_role");

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_role");

    navigate("/login");
  };

  return (
    <header className="fixed left-64 right-0 top-0 z-10 h-16 border-b border-slate-200 bg-white px-8">

      <div className="flex h-full items-center justify-between">

        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            {role === "platform_admin"
              ? "Admin Dashboard"
              : role === "api_provider"
              ? "Provider Dashboard"
              : "Developer Dashboard"}
          </h2>
        </div>

        <div className="flex items-center gap-5">

          <span className="rounded-full bg-slate-100 px-4 py-2 text-sm capitalize text-slate-600">
            {role?.replace("_", " ")}
          </span>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Logout
          </button>

        </div>

      </div>

    </header>
  );
}

export default Navbar;