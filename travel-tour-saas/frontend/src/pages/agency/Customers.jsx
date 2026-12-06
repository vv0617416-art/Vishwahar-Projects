import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import api from "../../services/api";

function AgencyCustomers() {
  const [customers, setCustomers] = useState([]);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm();

  // =========================================================
  // Fetch Customers + Users
  // =========================================================

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const [customersResponse, usersResponse] =
        await Promise.all([
          api.get("/customers/"),
          api.get("/users/"),
        ]);

      setCustomers(customersResponse.data);
      setUsers(usersResponse.data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to load customers"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // =========================================================
  // Create Customer
  // =========================================================

  const onSubmit = async (data) => {
    try {
      setError("");
      setSuccess("");

      const payload = {
        user_id: Number(data.user_id),
        organization_id: Number(data.organization_id),
        phone: data.phone,
        country: data.country,
        date_of_birth: data.date_of_birth,
      };

      await api.post("/customers/", payload);

      setSuccess("Customer created successfully.");

      reset();

      await fetchCustomers();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to create customer"
      );
    }
  };

  // =========================================================
  // Get User Details
  // =========================================================

  const getUser = (userId) => {
    return users.find(
      (user) => Number(user.id) === Number(userId)
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Customers
        </h1>

        <p className="text-gray-600 mt-2">
          Manage customers in your organization.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Success */}
      {success && (
        <div className="bg-green-100 text-green-700 px-4 py-3 rounded-lg mb-6">
          {success}
        </div>
      )}

      {/* =====================================================
          Create Customer
      ===================================================== */}

      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">
          Create Customer
        </h2>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* User ID */}
          <div className="mb-5">
            <label className="block text-gray-700 mb-2">
              User ID
            </label>

            <input
              type="number"
              placeholder="Enter user ID"
              {...register("user_id", {
                required: true,
              })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Organization ID */}
          <div className="mb-5">
            <label className="block text-gray-700 mb-2">
              Organization ID
            </label>

            <input
              type="number"
              placeholder="Enter organization ID"
              {...register("organization_id", {
                required: true,
              })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Phone */}
          <div className="mb-5">
            <label className="block text-gray-700 mb-2">
              Phone
            </label>

            <input
              type="text"
              placeholder="Enter phone number"
              {...register("phone", {
                required: true,
              })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Country */}
          <div className="mb-5">
            <label className="block text-gray-700 mb-2">
              Country
            </label>

            <input
              type="text"
              placeholder="Enter country"
              {...register("country", {
                required: true,
              })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Date of Birth */}
          <div className="mb-6">
            <label className="block text-gray-700 mb-2">
              Date of Birth
            </label>

            <input
              type="date"
              {...register("date_of_birth", {
                required: true,
              })}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {isSubmitting
              ? "Creating..."
              : "Create Customer"}
          </button>
        </form>
      </div>

      {/* =====================================================
          Customer List
      ===================================================== */}

      {loading ? (
        <div className="bg-white rounded-xl shadow p-6">
          <p className="text-gray-600">
            Loading customers...
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold text-gray-800">
              Customer List
            </h2>
          </div>

          {customers.length === 0 ? (
            <div className="p-6">
              <p className="text-gray-500">
                No customers found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-3 px-6">
                      ID
                    </th>

                    <th className="py-3 px-6">
                      User ID
                    </th>

                    <th className="py-3 px-6">
                      Full Name
                    </th>

                    <th className="py-3 px-6">
                      Email
                    </th>

                    <th className="py-3 px-6">
                      Organization ID
                    </th>

                    <th className="py-3 px-6">
                      Phone
                    </th>

                    <th className="py-3 px-6">
                      Country
                    </th>

                    <th className="py-3 px-6">
                      Date of Birth
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer) => {
                    const user = getUser(
                      customer.user_id
                    );

                    return (
                      <tr
                        key={customer.id}
                        className="border-b hover:bg-gray-50"
                      >
                        <td className="py-4 px-6">
                          {customer.id}
                        </td>

                        <td className="py-4 px-6">
                          {customer.user_id}
                        </td>

                        <td className="py-4 px-6">
                          {user?.full_name || "-"}
                        </td>

                        <td className="py-4 px-6">
                          {user?.email || "-"}
                        </td>

                        <td className="py-4 px-6">
                          {customer.organization_id}
                        </td>

                        <td className="py-4 px-6">
                          {customer.phone || "-"}
                        </td>

                        <td className="py-4 px-6">
                          {customer.country || "-"}
                        </td>

                        <td className="py-4 px-6">
                          {customer.date_of_birth || "-"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AgencyCustomers;