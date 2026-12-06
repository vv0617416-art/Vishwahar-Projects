import { useEffect, useState } from "react";
import api from "../../services/api";

function AgencyVendors() {
  const [vendors, setVendors] = useState([]);

  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [vendorType, setVendorType] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [editingVendorId, setEditingVendorId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchVendors = async () => {
    try {
      setLoading(true);

      const response = await api.get("/vendors/");
      setVendors(response.data);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail || "Failed to load vendors"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !companyName.trim() ||
      !contactName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !vendorType.trim()
    ) {
      setError("Please fill all fields");
      return;
    }

    setSubmitting(true);

    const vendorData = {
      company_name: companyName.trim(),
      contact_name: contactName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      vendor_type: vendorType.trim(),
    };

    try {
      if (editingVendorId) {
        await api.put(
          `/vendors/${editingVendorId}`,
          vendorData
        );

        setSuccess("Vendor updated successfully");
      } else {
        await api.post("/vendors/", vendorData);

        setSuccess("Vendor created successfully");
      }

      resetForm();
      await fetchVendors();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          (editingVendorId
            ? "Failed to update vendor"
            : "Failed to create vendor")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (vendor) => {
    setEditingVendorId(vendor.id);

    setCompanyName(vendor.company_name || "");
    setContactName(vendor.contact_name || "");
    setEmail(vendor.email || "");
    setPhone(vendor.phone || "");
    setVendorType(vendor.vendor_type || "");

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (vendorId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this vendor?"
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.delete(`/vendors/${vendorId}`);

      setSuccess("Vendor deleted successfully");

      if (editingVendorId === vendorId) {
        resetForm();
      }

      await fetchVendors();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.detail ||
          "Failed to delete vendor"
      );
    }
  };

  const resetForm = () => {
    setEditingVendorId(null);
    setCompanyName("");
    setContactName("");
    setEmail("");
    setPhone("");
    setVendorType("");
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Vendors
        </h1>

        <p className="text-gray-600 mt-2">
          Manage vendors in your organization.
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

      {/* Create / Update Vendor */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-5">
          {editingVendorId
            ? "Update Vendor"
            : "Create Vendor"}
        </h2>

        <form onSubmit={handleSubmit}>
          {/* Company Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Name
            </label>

            <input
              type="text"
              value={companyName}
              onChange={(e) =>
                setCompanyName(e.target.value)
              }
              placeholder="Enter company name"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Contact Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contact Name
            </label>

            <input
              type="text"
              value={contactName}
              onChange={(e) =>
                setContactName(e.target.value)
              }
              placeholder="Enter contact name"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Email */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="Enter email"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Phone */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone
            </label>

            <input
              type="text"
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value)
              }
              placeholder="Enter phone number"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Vendor Type */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vendor Type
            </label>

            <input
              type="text"
              value={vendorType}
              onChange={(e) =>
                setVendorType(e.target.value)
              }
              placeholder="Example: Transport, Hotel, Guide"
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting
                ? editingVendorId
                  ? "Updating..."
                  : "Creating..."
                : editingVendorId
                ? "Update Vendor"
                : "Create Vendor"}
            </button>

            {editingVendorId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-500 text-white px-5 py-2.5 rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Vendor List */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-800">
            Vendor List
          </h2>
        </div>

        {loading ? (
          <div className="p-6">
            <p className="text-gray-600">
              Loading vendors...
            </p>
          </div>
        ) : vendors.length === 0 ? (
          <div className="p-6">
            <p className="text-gray-500">
              No vendors found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    ID
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Company Name
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Contact Name
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Email
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Phone
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Vendor Type
                  </th>

                  <th className="py-3 px-6 text-sm font-semibold text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {vendors.map((vendor) => (
                  <tr
                    key={vendor.id}
                    className="border-b hover:bg-gray-50"
                  >
                    <td className="py-4 px-6">
                      {vendor.id}
                    </td>

                    <td className="py-4 px-6 font-medium text-gray-800">
                      {vendor.company_name}
                    </td>

                    <td className="py-4 px-6">
                      {vendor.contact_name}
                    </td>

                    <td className="py-4 px-6">
                      {vendor.email}
                    </td>

                    <td className="py-4 px-6">
                      {vendor.phone}
                    </td>

                    <td className="py-4 px-6">
                      {vendor.vendor_type}
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleEdit(vendor)
                          }
                          className="bg-yellow-500 text-white px-3 py-1.5 rounded-lg hover:bg-yellow-600"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(vendor.id)
                          }
                          className="bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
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

export default AgencyVendors;