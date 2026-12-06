import { useEffect, useState } from "react";
import {
  Building2,
  Plus,
  RefreshCw,
  Eye,
  UserPlus,
} from "lucide-react";

import api from "../../api/axios";

export default function Organizations() {
  const [organizations, setOrganizations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [showAdminForm, setShowAdminForm] = useState(false);

  const [selectedOrganization, setSelectedOrganization] =
    useState(null);

  const [organizationForm, setOrganizationForm] = useState({
    name: "",
    address: "",
    contact_email: "",
  });

  const [adminForm, setAdminForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [creatingOrganization, setCreatingOrganization] =
    useState(false);

  const [creatingAdmin, setCreatingAdmin] = useState(false);

  // ==========================================
  // GET ALL ORGANIZATIONS
  // ==========================================

  const fetchOrganizations = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/organizations/");

      const data = response.data;

      setOrganizations(
        Array.isArray(data)
          ? data
          : data.organizations || []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load organizations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  // ==========================================
  // ORGANIZATION FORM CHANGE
  // ==========================================

  const handleOrganizationChange = (e) => {
    setOrganizationForm({
      ...organizationForm,
      [e.target.name]: e.target.value,
    });
  };

  // ==========================================
  // ADMIN FORM CHANGE
  // ==========================================

  const handleAdminChange = (e) => {
    setAdminForm({
      ...adminForm,
      [e.target.name]: e.target.value,
    });
  };

  // ==========================================
  // CREATE ORGANIZATION
  // ==========================================

  const handleCreateOrganization = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setCreatingOrganization(true);

    try {
      await api.post("/organizations/", {
        name: organizationForm.name,
        address: organizationForm.address,
        contact_email: organizationForm.contact_email,
      });

      setMessage(
        "Organization created successfully."
      );

      setOrganizationForm({
        name: "",
        address: "",
        contact_email: "",
      });

      setShowForm(false);

      await fetchOrganizations();
    } catch (err) {
      const detail = err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map((item) => item.msg)
            .join(", ")
        );
      } else {
        setError(
          detail ||
            "Unable to create organization."
        );
      }
    } finally {
      setCreatingOrganization(false);
    }
  };

  // ==========================================
  // GET SINGLE ORGANIZATION
  // ==========================================

  const handleViewOrganization = async (
    organizationId
  ) => {
    setError("");
    setMessage("");

    try {
      const response = await api.get(
        `/organizations/${organizationId}`
      );

      setSelectedOrganization(response.data);
      setShowDetails(true);
      setShowAdminForm(false);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load organization details."
      );
    }
  };

  // ==========================================
  // CREATE ORGANIZATION ADMIN
  // ==========================================

  const handleCreateAdmin = async (e) => {
    e.preventDefault();

    if (!selectedOrganization) {
      return;
    }

    setError("");
    setMessage("");
    setCreatingAdmin(true);

    try {
      await api.post(
        `/organizations/${selectedOrganization.id}/admins`,
        {
          name: adminForm.name,
          email: adminForm.email,
          password: adminForm.password,
        }
      );

      setMessage(
        "Organization admin created successfully."
      );

      setAdminForm({
        name: "",
        email: "",
        password: "",
      });

      setShowAdminForm(false);
    } catch (err) {
      const detail = err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail
            .map((item) => item.msg)
            .join(", ")
        );
      } else {
        setError(
          detail ||
            "Unable to create organization admin."
        );
      }
    } finally {
      setCreatingAdmin(false);
    }
  };

  // ==========================================
  // CLOSE CREATE FORM
  // ==========================================

  const closeOrganizationForm = () => {
    setShowForm(false);

    setOrganizationForm({
      name: "",
      address: "",
      contact_email: "",
    });
  };

  // ==========================================
  // CLOSE DETAILS
  // ==========================================

  const closeDetails = () => {
    setShowDetails(false);
    setShowAdminForm(false);
    setSelectedOrganization(null);
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="space-y-6">

      {/* ======================================
          HEADER
      ======================================= */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <div className="flex items-center gap-2">
            <Building2
              size={22}
              className="text-blue-600"
            />

            <p className="text-sm font-medium text-blue-600">
              Management
            </p>
          </div>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Organizations
          </h1>

          <p className="mt-2 text-slate-500">
            Manage registered organizations and their admins.
          </p>
        </div>

        <div className="flex gap-3">

          <button
            onClick={fetchOrganizations}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                loading ? "animate-spin" : ""
              }
            />

            Refresh
          </button>

          <button
            onClick={() =>
              setShowForm(!showForm)
            }
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />

            {showForm
              ? "Close Form"
              : "Add Organization"}
          </button>

        </div>
      </div>

      {/* ======================================
          ERROR
      ======================================= */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {String(error)}
        </div>
      )}

      {/* ======================================
          SUCCESS
      ======================================= */}

      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* ======================================
          CREATE ORGANIZATION FORM
      ======================================= */}

      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-5">
            <h2 className="text-xl font-bold text-slate-900">
              Create Organization
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Enter the organization details.
            </p>
          </div>

          <form
            onSubmit={handleCreateOrganization}
            className="space-y-5"
          >

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              {/* NAME */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Organization Name
                </label>

                <input
                  name="name"
                  value={organizationForm.name}
                  onChange={handleOrganizationChange}
                  placeholder="Enter organization name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              {/* CONTACT EMAIL */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Contact Email
                </label>

                <input
                  type="email"
                  name="contact_email"
                  value={
                    organizationForm.contact_email
                  }
                  onChange={handleOrganizationChange}
                  placeholder="organization@example.com"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              {/* ADDRESS */}

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Address
                </label>

                <textarea
                  name="address"
                  value={organizationForm.address}
                  onChange={handleOrganizationChange}
                  placeholder="Enter organization address"
                  rows={3}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

            </div>

            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={closeOrganizationForm}
                className="rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={creatingOrganization}
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {creatingOrganization
                  ? "Creating..."
                  : "Create Organization"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* ======================================
          ORGANIZATION DETAILS
      ======================================= */}

      {showDetails && selectedOrganization && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center justify-between">

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Organization Details
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                View organization information and create its admin.
              </p>
            </div>

            <button
              onClick={closeDetails}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Close
            </button>

          </div>

          {/* DETAILS */}

          <div className="grid gap-4 md:grid-cols-2">

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Organization ID
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {selectedOrganization.id}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Name
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {selectedOrganization.name || "—"}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Contact Email
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {selectedOrganization.contact_email ||
                  "—"}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Created At
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {selectedOrganization.created_at
                  ? new Date(
                      selectedOrganization.created_at
                    ).toLocaleString()
                  : "—"}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 md:col-span-2">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Address
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {selectedOrganization.address || "—"}
              </p>
            </div>

          </div>

          {/* ==================================
              CREATE ADMIN
          =================================== */}

          <div className="mt-6 border-t border-slate-200 pt-6">

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

              <div>
                <h3 className="font-bold text-slate-800">
                  Organization Admin
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Create an admin user for this organization.
                </p>
              </div>

              <button
                onClick={() =>
                  setShowAdminForm(!showAdminForm)
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
              >
                <UserPlus size={18} />

                {showAdminForm
                  ? "Close Form"
                  : "Create Admin"}
              </button>

            </div>

            {/* ADMIN FORM */}

            {showAdminForm && (
              <form
                onSubmit={handleCreateAdmin}
                className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5"
              >

                <div className="grid gap-4 md:grid-cols-3">

                  {/* NAME */}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Name
                    </label>

                    <input
                      name="name"
                      value={adminForm.name}
                      onChange={handleAdminChange}
                      placeholder="Admin name"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                  {/* EMAIL */}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Email
                    </label>

                    <input
                      type="email"
                      name="email"
                      value={adminForm.email}
                      onChange={handleAdminChange}
                      placeholder="admin@example.com"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                  {/* PASSWORD */}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Password
                    </label>

                    <input
                      type="password"
                      name="password"
                      value={adminForm.password}
                      onChange={handleAdminChange}
                      placeholder="Admin password"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                      required
                    />
                  </div>

                </div>

                <div className="mt-4 flex justify-end">

                  <button
                    type="submit"
                    disabled={creatingAdmin}
                    className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {creatingAdmin
                      ? "Creating..."
                      : "Create Organization Admin"}
                  </button>

                </div>

              </form>
            )}

          </div>

        </div>
      )}

      {/* ======================================
          ORGANIZATION LIST
      ======================================= */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <Building2 size={21} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Organization List
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {organizations.length} organization(s)
              </p>
            </div>

          </div>

        </div>

        {/* LOADING */}

        {loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading organizations...
          </div>
        ) : organizations.length === 0 ? (
          <div className="p-10 text-center">

            <p className="font-semibold text-slate-700">
              No organizations found
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Create an organization to see it listed here.
            </p>

          </div>
        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">

                <tr>

                  <th className="px-6 py-4">
                    Organization
                  </th>

                  <th className="px-6 py-4">
                    Address
                  </th>

                  <th className="px-6 py-4">
                    Contact Email
                  </th>

                  <th className="px-6 py-4">
                    Created At
                  </th>

                  <th className="px-6 py-4">
                    Actions
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-slate-100">

                {organizations.map((org) => (

                  <tr
                    key={org.id}
                    className="transition hover:bg-slate-50"
                  >

                    {/* ORGANIZATION */}

                    <td className="px-6 py-4">

                      <div className="font-semibold text-slate-900">
                        {org.name || "—"}
                      </div>

                      <div className="mt-1 text-xs text-slate-500">
                        ID: {org.id}
                      </div>

                    </td>

                    {/* ADDRESS */}

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {org.address || "—"}
                    </td>

                    {/* CONTACT EMAIL */}

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {org.contact_email || "—"}
                    </td>

                    {/* CREATED AT */}

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {org.created_at
                        ? new Date(
                            org.created_at
                          ).toLocaleDateString()
                        : "—"}
                    </td>

                    {/* ACTIONS */}

                    <td className="px-6 py-4">

                      <button
                        onClick={() =>
                          handleViewOrganization(
                            org.id
                          )
                        }
                        className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Eye size={16} />

                        View
                      </button>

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