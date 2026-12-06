import { useEffect, useState } from "react";
import api from "../../services/api";

function Organizations() {
  const [organizations, setOrganizations] = useState([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subscriptionPlan, setSubscriptionPlan] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadOrganizations = async () => {
    try {
      setError("");

      const response = await api.get("/organizations/");
      setOrganizations(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load organizations"
      );
    }
  };

  useEffect(() => {
    loadOrganizations();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      await api.post("/organizations/", {
        name,
        email,
        phone,
        subscription_plan: subscriptionPlan,
      });

      setName("");
      setEmail("");
      setPhone("");
      setSubscriptionPlan("");

      setSuccess("Organization created successfully.");

      await loadOrganizations();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to create organization"
      );
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800">
        Organizations
      </h1>

      <p className="text-gray-500 mt-1">
        Manage travel organizations on the platform.
      </p>

      {/* Create Organization */}
      <div className="bg-white rounded-xl shadow p-6 mt-6">
        <h2 className="text-lg font-semibold mb-4">
          Create Organization
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">
            {success}
          </div>
        )}

        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {/* Organization Name */}
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Organization name"
            className="border rounded-lg px-4 py-2"
          />

          {/* Email */}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Email"
            className="border rounded-lg px-4 py-2"
          />

          {/* Phone */}
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            placeholder="Phone"
            className="border rounded-lg px-4 py-2"
          />

          {/* Subscription Plan */}
          <input
            type="text"
            value={subscriptionPlan}
            onChange={(e) =>
              setSubscriptionPlan(e.target.value)
            }
            required
            placeholder="Subscription plan"
            className="border rounded-lg px-4 py-2"
          />

          {/* Create Button */}
          <div className="md:col-span-2">
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Create
            </button>
          </div>
        </form>
      </div>

      {/* Organizations List */}
      <div className="bg-white rounded-xl shadow mt-6 overflow-hidden">
        <div className="p-6">
          <h2 className="text-lg font-semibold">
            Organizations
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="text-left px-6 py-3">
                  ID
                </th>

                <th className="text-left px-6 py-3">
                  Name
                </th>

                <th className="text-left px-6 py-3">
                  Email
                </th>

                <th className="text-left px-6 py-3">
                  Phone
                </th>

                <th className="text-left px-6 py-3">
                  Subscription Plan
                </th>
              </tr>
            </thead>

            <tbody>
              {organizations.map((organization) => (
                <tr
                  key={organization.id}
                  className="border-t"
                >
                  <td className="px-6 py-3">
                    {organization.id}
                  </td>

                  <td className="px-6 py-3">
                    {organization.name}
                  </td>

                  <td className="px-6 py-3">
                    {organization.email}
                  </td>

                  <td className="px-6 py-3">
                    {organization.phone}
                  </td>

                  <td className="px-6 py-3">
                    {organization.subscription_plan}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {organizations.length === 0 && (
          <div className="p-6 text-gray-500">
            No organizations found.
          </div>
        )}
      </div>
    </div>
  );
}

export default Organizations;