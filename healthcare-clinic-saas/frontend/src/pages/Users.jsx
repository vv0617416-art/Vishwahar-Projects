import { useEffect, useState } from "react";
import api from "../api/axios";
import Sidebar from "../components/Sidebar";

function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get("/users/all");

      console.log("USERS DATA:", response.data);

      if (Array.isArray(response.data)) {
        setUsers(response.data);
      } else {
        setUsers([]);
      }

    } catch (error) {
      console.error(error);
      alert("Failed to load users");
      setUsers([]);
    }
  };

  const deleteUser = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/users/${id}`);

      alert("User Deleted");

      fetchUsers();

    } catch (error) {
      alert(
        error.response?.data?.detail ||
        "Failed to delete user"
      );
    }
  };

  const filteredUsers = Array.isArray(users)
    ? users.filter((user) =>
        String(user?.email || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        String(user?.role || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        String(user?.id || "").includes(search)
      )
    : [];

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 p-8">
        <h1 className="text-5xl font-bold text-blue-600 mb-8">
          Users
        </h1>

        <div className="bg-white shadow-lg rounded-xl p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
            <h2 className="text-2xl font-semibold">
              User List
            </h2>

            <input
              type="text"
              placeholder="Search by email, role or id..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="border p-3 rounded-lg w-full md:w-96"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-blue-600 text-white">
                  <th className="p-3 text-left">
                    ID
                  </th>

                  <th className="p-3 text-left">
                    Email
                  </th>

                  <th className="p-3 text-left">
                    Role
                  </th>

                  <th className="p-3 text-left">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b hover:bg-gray-50 transition"
                    >
                      <td className="p-3">
                        {user.id}
                      </td>

                      <td className="p-3">
                        {user.email}
                      </td>

                      <td className="p-3">
                        <span
                          className={
                            user.role === "admin"
                              ? "bg-red-100 text-red-700 px-2 py-1 rounded"
                              : user.role === "doctor"
                              ? "bg-green-100 text-green-700 px-2 py-1 rounded"
                              : "bg-blue-100 text-blue-700 px-2 py-1 rounded"
                          }
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="p-3">
                        <button
                          onClick={() =>
                            deleteUser(user.id)
                          }
                          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="4"
                      className="text-center p-6 text-gray-500"
                    >
                      No Users Found
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Users;