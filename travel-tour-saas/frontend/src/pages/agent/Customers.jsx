import { useEffect, useState } from "react";
import api from "../../services/api";

function AgentCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/customers/");
      setCustomers(response.data);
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

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Customers
        </h1>

        <p className="text-gray-600 mt-2">
          View customers in your agency.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Customer List */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Customer List
          </h2>
        </div>

        {loading ? (
          <div className="p-6">
            <p className="text-gray-600">
              Loading customers...
            </p>
          </div>
        ) : customers.length === 0 ? (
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

                  <th className="py-3 px-6">
                    Created At
                  </th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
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

                    <td className="py-4 px-6">
                      {customer.created_at
                        ? new Date(
                            customer.created_at
                          ).toLocaleString()
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AgentCustomers;