import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="h-16 bg-white border-b flex items-center justify-between px-6">
      <div>
        <h1 className="text-xl font-bold text-blue-600">
          Travel & Tour SaaS
        </h1>
      </div>

      <div className="flex items-center gap-5">
        {user && (
          <span className="text-sm text-gray-600 capitalize">
            {user.role.replace("_", " ")}
          </span>
        )}

        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;