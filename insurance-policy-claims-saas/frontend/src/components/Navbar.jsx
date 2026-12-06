import { Bell, UserCircle } from "lucide-react";

function Navbar() {

  const role = localStorage.getItem("role");

  let title = "User";


  if (role === "company_admin") {

    title = "Admin";

  } else if (role === "customer") {

    title = "Customer";

  } else if (role === "agent") {

    title = "Agent";

  } else if (role === "surveyor") {

    title = "Surveyor";

  } else if (role === "super_admin") {

    title = "Super Admin";

  }


  return (

    <header className="navbar">


      {/* LEFT */}

      <div>

        <h3>
          {title}
        </h3>

        <p>
          Insurance Policy & Claims Management
        </p>

      </div>


      {/* RIGHT */}

      <div className="navbar-right">


        {/* Notification */}

        <button
          className="notification-btn"
          type="button"
        >

          <Bell size={20} />

        </button>


        {/* Profile */}

        <div className="profile">

          <UserCircle size={34} />

          <div>

            <strong>
              {title}
            </strong>

            <span>
              {role || "user"}
            </span>

          </div>

        </div>


      </div>

    </header>

  );

}

export default Navbar;