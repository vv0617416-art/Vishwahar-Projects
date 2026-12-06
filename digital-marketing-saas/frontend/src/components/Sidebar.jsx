import { Link } from "react-router-dom";

function Sidebar() {

  const token = localStorage.getItem("token");

  let role = null;

  if (token) {

    try {

      const payload = JSON.parse(
        atob(token.split(".")[1])
      );

      role = payload.role;

    } catch (error) {

      console.error(
        "Invalid token",
        error
      );

    }

  }

  const menus = [

    {
      name: "Dashboard",
      path: "/dashboard",
      roles: [
        "organization_admin",
        "marketing_manager",
        "client"
      ]
    },

    {
      name: "Organizations",
      path: "/organizations",
      roles: [
        "super_admin"
      ]
    },

    {
      name: "Users",
      path: "/users",
      roles: [
        "super_admin",
        "organization_admin"
      ]
    },

    {
      name: "Clients",
      path: "/clients",
      roles: [
        "organization_admin"
      ]
    },

    {
      name: "Campaigns",
      path: "/campaigns",
      roles: [
        "organization_admin",
        "marketing_manager",
        "client"
      ]
    },

    {
      name: "Approvals",
      path: "/approvals",
      roles: [
        "client"
      ]
    },

    {
      name: "Social Accounts",
      path: "/social-accounts",
      roles: [
        "marketing_manager"
      ]
    },

    {
      name: "Social Posts",
      path: "/social-posts",
      roles: [
        "marketing_manager"
      ]
    },

    {
      name: "Subscription",
      path: "/subscription",
      roles: [
        "super_admin",
        "organization_admin"
      ]
    }

  ];

  const visibleMenus = menus.filter(
    (menu) =>
      menu.roles.includes(role)
  );

  return (

    <div className="sidebar">

      <h3>Menu</h3>

      {visibleMenus.map((menu) => (

        <Link
          key={menu.path}
          to={menu.path}
        >
          {menu.name}
        </Link>

      ))}

    </div>

  );

}

export default Sidebar;