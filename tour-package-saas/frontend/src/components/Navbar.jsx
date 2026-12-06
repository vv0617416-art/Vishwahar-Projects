import { Link, useNavigate } from "react-router-dom";

function Navbar() {

    const navigate = useNavigate();

    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    const logout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("role");

        navigate("/login");

    };

    return (

        <nav className="bg-blue-600 text-white shadow-md">

            <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-4">

                <Link
                    to="/"
                    className="text-2xl font-bold"
                >
                    Travel Tour
                </Link>

                <div className="flex items-center gap-6">

                    <Link to="/">
                        Home
                    </Link>

                    <Link to="/packages">
                        Packages
                    </Link>

                    {/* Before Login */}

                    {!token && (
                        <>
                            <Link to="/login">
                                Login
                            </Link>

                            <Link to="/register">
                                Register
                            </Link>
                        </>
                    )}

                    {/* Admin */}

                    {token && role === "admin" && (
                        <>
                            <Link to="/admin-dashboard">
                                Dashboard
                            </Link>

                            <Link to="/admin/packages">
                                Manage Packages
                            </Link>

                            <Link to="/assign-guide">
                                Assign Guide
                            </Link>

                            <button
                                onClick={logout}
                                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded"
                            >
                                Logout
                            </button>
                        </>
                    )}

                    {/* Customer */}

                    {token && role === "customer" && (
                        <>
                            <Link to="/customer-dashboard">
                                Dashboard
                            </Link>

                            <Link to="/my-bookings">
                                My Bookings
                            </Link>

                            <button
                                onClick={logout}
                                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded"
                            >
                                Logout
                            </button>
                        </>
                    )}

                    {/* Tour Guide */}

                    {token && role === "tour_guide" && (
                        <>
                            <Link to="/guide-dashboard">
                                My Trips
                            </Link>

                            <button
                                onClick={logout}
                                className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded"
                            >
                                Logout
                            </button>
                        </>
                    )}

                </div>

            </div>

        </nav>

    );

}

export default Navbar;