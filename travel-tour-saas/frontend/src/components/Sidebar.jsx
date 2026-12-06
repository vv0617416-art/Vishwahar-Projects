import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { user } = useAuth();

  const menus = {
    super_admin: [
      {
        name: "Dashboard",
        path: "/superadmin/dashboard",
      },
      {
        name: "Organizations",
        path: "/superadmin/organizations",
      },
      {
        name: "Users",
        path: "/superadmin/users",
      },
    ],

    agency_admin: [
      {
        name: "Dashboard",
        path: "/agency/dashboard",
      },
      {
        name: "Users",
        path: "/agency/users",
      },
      {
        name: "Customers",
        path: "/agency/customers",
      },
      {
        name: "Destinations",
        path: "/agency/destinations",
      },
      {
        name: "Tours",
        path: "/agency/tours",
      },
      {
        name: "Itineraries",
        path: "/agency/itineraries",
      },
      {
        name: "Bookings",
        path: "/agency/bookings",
      },
      {
        name: "Vendors",
        path: "/agency/vendors",
      },
      {
        name: "Booking Services",
        path: "/agency/booking-services",
      },
      {
        name: "Documents",
        path: "/agency/documents",
      },
      {
        name: "Reviews",
        path: "/agency/reviews",
      },
    ],

    travel_agent: [
      {
        name: "Dashboard",
        path: "/agent/dashboard",
      },
      {
        name: "Customers",
        path: "/agent/customers",
      },
      {
        name: "Tours",
        path: "/agent/tours",
      },
      {
        name: "Bookings",
        path: "/agent/bookings",
      },
      {
        name: "Booking Services",
        path: "/agent/booking-services",
      },
    ],

    customer: [
      {
        name: "Dashboard",
        path: "/customer/dashboard",
      },
      {
        name: "Tours",
        path: "/customer/tours",
      },
      {
        name: "Bookings",
        path: "/customer/bookings",
      },
      {
        name: "Payments",
        path: "/customer/payments",
      },
      {
        name: "Documents",
        path: "/customer/documents",
      },
      {
        name: "Reviews",
        path: "/customer/reviews",
      },
    ],

    vendor: [
      {
        name: "Dashboard",
        path: "/vendor/dashboard",
      },
      {
        name: "Booking Services",
        path: "/vendor/booking-services",
      },
    ],
  };

  const roleMenus = user ? menus[user.role] || [] : [];

  return (
    <aside className="w-64 min-h-[calc(100vh-4rem)] bg-gray-900 text-white p-4">

      <div className="mb-6">
        <p className="text-xs text-gray-400 uppercase">
          Role
        </p>

        <p className="font-semibold capitalize mt-1">
          {user?.role?.replace("_", " ")}
        </p>
      </div>

      <nav className="space-y-2">
        {roleMenus.map((menu) => (
          <NavLink
            key={menu.path}
            to={menu.path}
            className={({ isActive }) =>
              `block px-4 py-3 rounded-lg transition ${
                isActive
                  ? "bg-blue-600"
                  : "hover:bg-gray-800"
              }`
            }
          >
            {menu.name}
          </NavLink>
        ))}
      </nav>

    </aside>
  );
}

export default Sidebar;