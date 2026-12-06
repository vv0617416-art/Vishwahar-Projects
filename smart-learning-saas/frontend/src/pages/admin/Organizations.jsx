import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";

function Organizations() {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      const res = await api.get("/organizations/");
      setOrganizations(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load organizations"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <h2 className="text-2xl font-bold">
          Loading...
        </h2>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Organizations
        </h1>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3">ID</th>
              <th className="border p-3">Organization</th>
              <th className="border p-3">Subscription</th>
              <th className="border p-3">Created Date</th>
            </tr>
          </thead>

          <tbody>
            {organizations.length > 0 ? (
              organizations.map((org) => (
                <tr
                  key={org.id}
                  className="hover:bg-gray-50"
                >
                  <td className="border p-3">
                    {org.id}
                  </td>

                  <td className="border p-3">
                    {org.organization_name}
                  </td>

                  <td className="border p-3">
                    {org.subscription_plan}
                  </td>

                  <td className="border p-3">
                    {org.created_at
                      ? new Date(
                          org.created_at
                        ).toLocaleDateString()
                      : "-"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="text-center py-6 text-gray-500"
                >
                  No Organizations Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Organizations;