import { useEffect, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await API.get("/employee/all", { headers });
      setEmployees(res.data);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail || "Failed to load employees."
      );
    } finally {
      setLoading(false);
    }
  };

  const getDesignationColor = (designation) => {
    const d = designation?.toLowerCase() || "";
    if (d.includes("manager")) return "bg-purple-100 text-purple-700";
    if (d.includes("chef")) return "bg-orange-100 text-orange-700";
    if (d.includes("cashier")) return "bg-blue-100 text-blue-700";
    return "bg-gray-100 text-gray-700";
  };

  return (
    <>
      <Navbar />
      <div className="p-8 bg-gray-100 min-h-screen">

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Employee Management</h1>
            <p className="text-gray-500 mt-1">
              {loading ? "Loading..." : `${employees.length} employee${employees.length !== 1 ? "s" : ""} found`}
            </p>
          </div>
          <button
            onClick={() => (window.location.href = "/create-employee")}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg font-medium transition"
          >
            + Add Employee
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
            {error}
            <button
              onClick={fetchEmployees}
              className="ml-3 underline hover:no-underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600"></div>
          </div>
        ) : employees.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-6xl mb-4">👥</div>
            <p className="text-xl font-medium">No employees yet</p>
            <p className="text-sm mt-1">Click "Add Employee" to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {employees.map((employee) => (
              <div
                key={employee.id}
                className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 hover:shadow-md transition"
              >
                {/* Avatar + Name */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-lg">
                    {(employee.user_name || "?")[0].toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-semibold text-gray-800 leading-tight">
                      {employee.user_name || `User #${employee.user_id}`}
                    </h2>
                    <p className="text-xs text-gray-400">
                      {employee.user_email || "—"}
                    </p>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Branch</span>
                    <span className="font-medium text-gray-700">
                      {employee.branch_name || `Branch #${employee.branch_id}`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Designation</span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getDesignationColor(
                        employee.designation
                      )}`}
                    >
                      {employee.designation}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Salary</span>
                    <span className="font-semibold text-green-700">
                      ₹{Number(employee.salary).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 text-xs text-gray-400">
                  Employee ID: #{employee.id}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </>
  );
}

export default Employees;
