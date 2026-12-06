function Navbar() {
  const token = localStorage.getItem("token");
  let role = "";
  let userName = "";

  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      role = payload.role;
      userName = payload.name || payload.email || "";
    } catch (err) {
      console.log(err);
    }
  }

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("cart");
    window.location.href = "/";
  };

  const navBtn = (label, path) => (
    <button
      key={path}
      onClick={() => (window.location.href = path)}
      className="hover:text-orange-300 transition font-medium"
    >
      {label}
    </button>
  );

  return (
    <nav className="bg-gray-900 text-white px-8 py-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex gap-6 items-center">
        <span className="text-orange-400 font-bold text-lg mr-4">🍽️ RestaurantSaaS</span>

        {role === "franchise_owner" && (
          <>
            {navBtn("Dashboard", "/owner-dashboard")}
            {navBtn("Branches", "/branches")}
            {navBtn("Employees", "/employees")}
            {navBtn("Menu", "/menu")}
            {navBtn("Inventory", "/inventory")}
            {navBtn("Orders", "/my-orders")}
          </>
        )}

        {role === "branch_manager" && (
          <>
            {navBtn("Dashboard", "/manager-dashboard")}
            {navBtn("Menu", "/menu")}
            {navBtn("Inventory", "/inventory")}
            {navBtn("Employees", "/employees")}
            {navBtn("Orders", "/my-orders")}
          </>
        )}

        {role === "employee" && (
          <>
            {navBtn("Dashboard", "/employee-dashboard")}
            {navBtn("Inventory", "/inventory")}
            {navBtn("Orders", "/my-orders")}
          </>
        )}

        {role === "customer" && (
          <>
            {navBtn("Menu", "/customer-menu")}
            {navBtn("My Orders", "/my-orders")}
          </>
        )}

        <div className="ml-auto flex items-center gap-4">
          {userName && (
            <span className="text-gray-300 text-sm hidden md:block">{userName}</span>
          )}
          <button
            onClick={logout}
            className="bg-red-600 px-4 py-2 rounded-lg hover:bg-red-700 transition text-sm font-medium"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
