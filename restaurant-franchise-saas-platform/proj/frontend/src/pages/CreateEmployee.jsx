import { useState, useEffect } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";

function CreateEmployee() {
  const [userId, setUserId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [designation, setDesignation] = useState("");
  const [salary, setSalary] = useState("");

  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchDropdownData();
  }, []);

  const fetchDropdownData = async () => {
    setLoading(true);
    setError("");
    try {
      const [usersRes, branchesRes] = await Promise.all([
        API.get("/employee/users/available", { headers }),
        API.get("/branch/all", { headers }),
      ]);
      setUsers(usersRes.data);
      setBranches(branchesRes.data);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
          "Failed to load data. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  const createEmployee = async (e) => {
    e.preventDefault();
    setError("");

    if (!userId || !branchId || !designation || !salary) {
      setError("Please fill in all fields.");
      return;
    }

    setSubmitting(true);
    try {
      await API.post(
        "/employee/create",
        {
          user_id: Number(userId),
          branch_id: Number(branchId),
          designation: designation.trim(),
          salary: Number(salary),
        },
        { headers }
      );

      alert("Employee added successfully!");
      window.location.href = "/employees";
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
          "Failed to add employee. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-100 flex justify-center items-start py-12 px-4">
        <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-lg">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Add Employee</h1>
            <button
              onClick={() => (window.location.href = "/employees")}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              ← Back
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-5 text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-10 text-gray-500">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-3"></div>
              Loading branches and users...
            </div>
          ) : (
            <form onSubmit={createEmployee} className="space-y-5">

              {/* Select User */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select User
                </label>
                <select
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                  required
                >
                  <option value="">-- Choose a user --</option>
                  {users.length === 0 ? (
                    <option disabled>No users available</option>
                  ) : (
                    users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email}) — {u.role}
                      </option>
                    ))
                  )}
                </select>
                {users.length === 0 && !loading && (
                  <p className="text-xs text-amber-600 mt-1">
                    No users with 'employee' or 'branch_manager' role found.
                    Register users first.
                  </p>
                )}
              </div>

              {/* Select Branch */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assign to Branch
                </label>
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                  required
                >
                  <option value="">-- Choose a branch --</option>
                  {branches.length === 0 ? (
                    <option disabled>No branches available</option>
                  ) : (
                    branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.branch_name} — {b.address}
                      </option>
                    ))
                  )}
                </select>
                {branches.length === 0 && !loading && (
                  <p className="text-xs text-amber-600 mt-1">
                    No branches found. Create a branch first.
                  </p>
                )}
              </div>

              {/* Designation */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Designation
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chef, Cashier, Waiter"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                  required
                />
              </div>

              {/* Salary */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Monthly Salary (₹)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 25000"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  min="0"
                  className="w-full border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting || users.length === 0 || branches.length === 0}
                className={`w-full py-3 rounded-lg font-semibold text-white transition ${
                  submitting || users.length === 0 || branches.length === 0
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {submitting ? "Adding Employee..." : "Add Employee"}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}

export default CreateEmployee;
