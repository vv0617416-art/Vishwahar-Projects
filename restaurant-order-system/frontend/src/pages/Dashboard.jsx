import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await api.get("/auth/me");

        setUser(response.data);
      } catch (error) {
        localStorage.removeItem("access_token");

        toast.error(
          "Session expired. Please login again."
        );

        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("access_token");

    toast.success("Logged out successfully!");

    navigate("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg text-gray-600">
          Loading...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

          <h1 className="text-2xl font-bold text-orange-600">
            Restaurant
          </h1>

          <div className="flex items-center gap-4">

            <div className="text-right">

              <p className="font-semibold text-gray-800">
                {user?.name}
              </p>

              <p className="text-sm text-gray-500">
                {user?.role}
              </p>

            </div>

            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
            >
              Logout
            </button>

          </div>

        </div>
      </nav>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <div className="max-w-7xl mx-auto px-6 py-8">

        <h2 className="text-3xl font-bold text-gray-800">
          Welcome, {user?.name}
        </h2>

        <p className="text-gray-600 mt-2">
          Manage your restaurant activities from here.
        </p>

        {/* =================================================
            ADMIN DASHBOARD
        ================================================= */}

        {user?.role === "ADMIN" && (
          <div className="mt-6">

            <button
              onClick={() =>
                navigate("/admin-dashboard")
              }
              className="w-full md:w-auto bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-orange-700 transition"
            >
              📊 Open Admin Dashboard
            </button>

          </div>
        )}

        {/* =================================================
            NAVIGATION CARDS
        ================================================= */}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">

          {/* Menu */}

          <button
            onClick={() => navigate("/menu")}
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md text-left transition"
          >

            <div className="text-3xl mb-4">
              🍽️
            </div>

            <h3 className="text-xl font-bold text-gray-800">
              Menu
            </h3>

            <p className="text-gray-500 mt-2">
              Browse restaurant menu
            </p>

          </button>

          {/* Cart */}

          <button
            onClick={() => navigate("/cart")}
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md text-left transition"
          >

            <div className="text-3xl mb-4">
              🛒
            </div>

            <h3 className="text-xl font-bold text-gray-800">
              Cart
            </h3>

            <p className="text-gray-500 mt-2">
              Manage your cart items
            </p>

          </button>

          {/* Orders */}

          <button
            onClick={() => navigate("/orders")}
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md text-left transition"
          >

            <div className="text-3xl mb-4">
              📦
            </div>

            <h3 className="text-xl font-bold text-gray-800">
              Orders
            </h3>

            <p className="text-gray-500 mt-2">
              View your food orders
            </p>

          </button>

          {/* Reservations */}

          <button
            onClick={() =>
              navigate("/reservations")
            }
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md text-left transition"
          >

            <div className="text-3xl mb-4">
              🪑
            </div>

            <h3 className="text-xl font-bold text-gray-800">
              Reservations
            </h3>

            <p className="text-gray-500 mt-2">
              Reserve your restaurant table
            </p>

          </button>

        </div>

        {/* =================================================
            ACCOUNT INFORMATION
        ================================================= */}

        <div className="bg-white rounded-xl shadow-sm p-6 mt-8">

          <h3 className="text-xl font-bold text-gray-800 mb-5">
            Account Information
          </h3>

          <div className="grid md:grid-cols-3 gap-6">

            {/* Name */}

            <div>

              <p className="text-sm text-gray-500">
                Name
              </p>

              <p className="font-semibold text-gray-800 mt-1">
                {user?.name}
              </p>

            </div>

            {/* Email */}

            <div>

              <p className="text-sm text-gray-500">
                Email
              </p>

              <p className="font-semibold text-gray-800 mt-1">
                {user?.email}
              </p>

            </div>

            {/* Role */}

            <div>

              <p className="text-sm text-gray-500">
                Role
              </p>

              <p
                className={`font-semibold mt-1 ${
                  user?.role === "ADMIN"
                    ? "text-orange-600"
                    : "text-gray-800"
                }`}
              >
                {user?.role}
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;