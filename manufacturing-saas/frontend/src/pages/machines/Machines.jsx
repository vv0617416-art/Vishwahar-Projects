import { useEffect, useState } from "react";
import api from "../../api/axios";

const emptyForm = {
  organization_id: "",
  machine_name: "",
  machine_code: "",
  machine_type: "",
  status: "AVAILABLE",
  last_maintenance_date: "",
  next_maintenance_date: "",
};

const statusOptions = [
  "AVAILABLE",
  "IN_USE",
  "MAINTENANCE",
  "BREAKDOWN",
  "INACTIVE",
];

export default function Machines() {
  const [machines, setMachines] = useState([]);
  const [organizations, setOrganizations] = useState([]);

  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");

  const [maintenanceRequired, setMaintenanceRequired] =
    useState([]);

  const [showMaintenance, setShowMaintenance] =
    useState(false);

  const [uploadMachine, setUploadMachine] =
    useState(null);

  const [maintenanceFile, setMaintenanceFile] =
    useState(null);

  const [uploading, setUploading] = useState(false);

  // =========================
  // GET MACHINES
  // =========================
  const fetchMachines = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/machines");

      setMachines(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load machines."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // GET ORGANIZATIONS
  // =========================
  const fetchOrganizations = async () => {
    try {
      const response = await api.get("/organizations");

      setOrganizations(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (err) {
      console.error(
        "Unable to load organizations:",
        err
      );
    }
  };

  useEffect(() => {
    fetchMachines();
    fetchOrganizations();
  }, []);

  // =========================
  // FORM CHANGE
  // =========================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // CREATE / UPDATE MACHINE
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        const payload = {
          machine_name: form.machine_name,
          machine_code: form.machine_code,
          machine_type: form.machine_type,
          status: form.status,
          last_maintenance_date:
            form.last_maintenance_date,
          next_maintenance_date:
            form.next_maintenance_date,
        };

        await api.put(
          `/machines/${editingId}`,
          payload
        );
      } else {
        const payload = {
          organization_id: Number(
            form.organization_id
          ),
          machine_name: form.machine_name,
          machine_code: form.machine_code,
          machine_type: form.machine_type,
          status: form.status,
          last_maintenance_date:
            form.last_maintenance_date,
          next_maintenance_date:
            form.next_maintenance_date,
        };

        await api.post("/machines", payload);
      }

      resetForm();
      await fetchMachines();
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
            "Unable to save machine."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // EDIT MACHINE
  // =========================
  const handleEdit = (machine) => {
    setForm({
      organization_id:
        machine.organization_id ?? "",
      machine_name:
        machine.machine_name || "",
      machine_code:
        machine.machine_code || "",
      machine_type:
        machine.machine_type || "",
      status:
        machine.status || "AVAILABLE",
      last_maintenance_date:
        machine.last_maintenance_date || "",
      next_maintenance_date:
        machine.next_maintenance_date || "",
    });

    setEditingId(machine.id);
    setShowForm(true);
    setError("");
  };

  // =========================
  // MAINTENANCE REQUIRED
  // =========================
  const handleMaintenanceRequired = async () => {
    try {
      setError("");

      const response = await api.get(
        "/machines/maintenance-required"
      );

      const data = response.data;

      if (Array.isArray(data)) {
        setMaintenanceRequired(data);
      } else if (data) {
        setMaintenanceRequired([data]);
      } else {
        setMaintenanceRequired([]);
      }

      setShowMaintenance(true);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to check maintenance-required machines."
      );
    }
  };

  // =========================
  // UPLOAD MAINTENANCE DOCUMENT
  // =========================
  const handleUploadDocument = async (e) => {
    e.preventDefault();

    if (!uploadMachine) return;

    if (!maintenanceFile) {
      setError("Please select a maintenance document.");
      return;
    }

    try {
      setUploading(true);
      setError("");

      const formData = new FormData();

      formData.append(
        "file",
        maintenanceFile
      );

      await api.post(
        `/machines/${uploadMachine.id}/upload-maintenance-document`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setUploadMachine(null);
      setMaintenanceFile(null);

      await fetchMachines();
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
            "Unable to upload maintenance document."
        );
      }
    } finally {
      setUploading(false);
    }
  };

  // =========================
  // RESET FORM
  // =========================
  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  // =========================
  // ORGANIZATION NAME
  // =========================
  const getOrganizationName = (organizationId) => {
    const organization = organizations.find(
      (org) => org.id === organizationId
    );

    return (
      organization?.name ||
      `Organization #${organizationId}`
    );
  };

  // =========================
  // SEARCH
  // =========================
  const filteredMachines = machines.filter(
    (machine) => {
      const searchText =
        search.toLowerCase();

      return (
        machine.machine_name
          ?.toLowerCase()
          .includes(searchText) ||
        machine.machine_code
          ?.toLowerCase()
          .includes(searchText) ||
        machine.machine_type
          ?.toLowerCase()
          .includes(searchText) ||
        machine.status
          ?.toLowerCase()
          .includes(searchText)
      );
    }
  );

  // =========================
  // STATUS STYLE
  // =========================
  const getStatusStyle = (status) => {
    switch (status) {
      case "AVAILABLE":
        return "bg-green-100 text-green-700";

      case "IN_USE":
        return "bg-blue-100 text-blue-700";

      case "MAINTENANCE":
        return "bg-amber-100 text-amber-700";

      case "BREAKDOWN":
        return "bg-red-100 text-red-700";

      case "INACTIVE":
        return "bg-gray-100 text-gray-600";

      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="space-y-6">

      {/* ================= HEADER ================= */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">

        <div>
          <p className="text-sm font-semibold text-blue-600">
            Manufacturing
          </p>

          <h1 className="mt-1 text-3xl font-bold text-gray-900">
            Machines
          </h1>

          <p className="mt-2 text-gray-500">
            Manage production machines, maintenance schedules and documents.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={handleMaintenanceRequired}
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 font-semibold text-amber-700 transition hover:bg-amber-100"
          >
            Maintenance Required
          </button>

          <button
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setShowForm(true);
              }
            }}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            {showForm
              ? "Close Form"
              : "+ Add Machine"}
          </button>

        </div>
      </div>

      {/* ================= ERROR ================= */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ================= CREATE / UPDATE FORM ================= */}
      {showForm && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900">
              {editingId
                ? "Update Machine"
                : "Create Machine"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter the production machine details.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >

            {/* ORGANIZATION - CREATE ONLY */}
            {!editingId && (
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Organization
                </label>

                <select
                  name="organization_id"
                  value={form.organization_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">
                    Select Organization
                  </option>

                  {organizations.map(
                    (organization) => (
                      <option
                        key={organization.id}
                        value={organization.id}
                      >
                        {organization.name}
                      </option>
                    )
                  )}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* MACHINE NAME */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Machine Name
                </label>

                <input
                  type="text"
                  name="machine_name"
                  value={form.machine_name}
                  onChange={handleChange}
                  placeholder="e.g. CNC Machine"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* MACHINE CODE */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Machine Code
                </label>

                <input
                  type="text"
                  name="machine_code"
                  value={form.machine_code}
                  onChange={handleChange}
                  placeholder="e.g. CNC-001"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* MACHINE TYPE */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Machine Type
                </label>

                <input
                  type="text"
                  name="machine_type"
                  value={form.machine_type}
                  onChange={handleChange}
                  placeholder="e.g. CNC"
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* STATUS */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Status
                </label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  {statusOptions.map(
                    (status) => (
                      <option
                        key={status}
                        value={status}
                      >
                        {status}
                      </option>
                    )
                  )}
                </select>
              </div>

              {/* LAST MAINTENANCE */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Last Maintenance Date
                </label>

                <input
                  type="date"
                  name="last_maintenance_date"
                  value={
                    form.last_maintenance_date
                  }
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* NEXT MAINTENANCE */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Next Maintenance Date
                </label>

                <input
                  type="date"
                  name="next_maintenance_date"
                  value={
                    form.next_maintenance_date
                  }
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

            </div>

            {/* BUTTONS */}
            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Machine"
                  : "Create Machine"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* ================= MACHINE LIST ================= */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

        <div className="flex flex-col gap-4 border-b border-gray-100 px-6 py-5 md:flex-row md:items-center md:justify-between">

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Machine List
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredMachines.length} machine(s)
            </p>
          </div>

          <div className="flex gap-3">

            <input
              type="text"
              placeholder="Search machines..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <button
              onClick={fetchMachines}
              className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Refresh
            </button>

          </div>
        </div>

        {/* TABLE */}
        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading machines...
          </div>
        ) : filteredMachines.length === 0 ? (
          <div className="p-12 text-center">

            <div className="text-4xl">
              ⚙️
            </div>

            <p className="mt-4 font-semibold text-gray-700">
              No machines found
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Add a machine to see it here.
            </p>

          </div>
        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">

                <tr>
                  <th className="px-6 py-4">
                    Machine
                  </th>

                  <th className="px-6 py-4">
                    Organization
                  </th>

                  <th className="px-6 py-4">
                    Type
                  </th>

                  <th className="px-6 py-4">
                    Status
                  </th>

                  <th className="px-6 py-4">
                    Maintenance
                  </th>

                  <th className="px-6 py-4 text-right">
                    Actions
                  </th>
                </tr>

              </thead>

              <tbody className="divide-y divide-gray-100">

                {filteredMachines.map(
                  (machine) => (
                    <tr
                      key={machine.id}
                      className="transition hover:bg-gray-50"
                    >

                      {/* MACHINE */}
                      <td className="px-6 py-4">

                        <div className="font-semibold text-gray-900">
                          {machine.machine_name}
                        </div>

                        <div className="mt-1 text-xs text-gray-500">
                          {machine.machine_code}
                        </div>

                      </td>

                      {/* ORGANIZATION */}
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {getOrganizationName(
                          machine.organization_id
                        )}
                      </td>

                      {/* TYPE */}
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {machine.machine_type}
                      </td>

                      {/* STATUS */}
                      <td className="px-6 py-4">

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            machine.status
                          )}`}
                        >
                          {machine.status}
                        </span>

                      </td>

                      {/* MAINTENANCE */}
                      <td className="px-6 py-4">

                        <div className="text-sm text-gray-700">
                          Next:
                          <span className="ml-1 font-semibold">
                            {
                              machine.next_maintenance_date
                            }
                          </span>
                        </div>

                        <div className="mt-1 text-xs text-gray-500">
                          Last:{" "}
                          {
                            machine.last_maintenance_date
                          }
                        </div>

                      </td>

                      {/* ACTIONS */}
                      <td className="px-6 py-4">

                        <div className="flex flex-wrap justify-end gap-2">

                          <button
                            onClick={() =>
                              handleEdit(machine)
                            }
                            className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              setUploadMachine(machine)
                            }
                            className="rounded-lg border border-purple-200 bg-purple-50 px-3 py-2 text-sm font-medium text-purple-600 hover:bg-purple-100"
                          >
                            Document
                          </button>

                        </div>

                      </td>

                    </tr>
                  )
                )}

              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* ================= MAINTENANCE MODAL ================= */}
      {showMaintenance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-6 flex items-center justify-between">

              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Maintenance Required
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Machines requiring maintenance.
                </p>
              </div>

              <button
                onClick={() =>
                  setShowMaintenance(false)
                }
                className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
              >
                ✕
              </button>

            </div>

            {maintenanceRequired.length === 0 ? (
              <div className="rounded-xl bg-green-50 p-6 text-center">

                <p className="font-semibold text-green-700">
                  No machines require maintenance.
                </p>

              </div>
            ) : (
              <div className="space-y-3">

                {maintenanceRequired.map(
                  (machine, index) => {

                    if (
                      typeof machine !== "object"
                    ) {
                      return (
                        <div
                          key={index}
                          className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
                        >
                          {String(machine)}
                        </div>
                      );
                    }

                    return (
                      <div
                        key={
                          machine.id ||
                          index
                        }
                        className="rounded-xl border border-amber-200 bg-amber-50 p-4"
                      >

                        <p className="font-semibold text-gray-900">
                          {machine.machine_name ||
                            `Machine #${machine.id}`}
                        </p>

                        <p className="mt-1 text-sm text-gray-600">
                          Code:{" "}
                          {machine.machine_code ||
                            "—"}
                        </p>

                        <p className="mt-1 text-sm text-gray-600">
                          Next Maintenance:{" "}
                          {machine.next_maintenance_date ||
                            "—"}
                        </p>

                      </div>
                    );
                  }
                )}

              </div>
            )}

            <div className="mt-6 flex justify-end">

              <button
                onClick={() =>
                  setShowMaintenance(false)
                }
                className="rounded-xl bg-gray-900 px-5 py-3 font-semibold text-white hover:bg-gray-800"
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

      {/* ================= UPLOAD DOCUMENT MODAL ================= */}
      {uploadMachine && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

            <div className="mb-6">

              <h2 className="text-xl font-bold text-gray-900">
                Maintenance Document
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Upload document for{" "}
                <span className="font-semibold text-gray-700">
                  {uploadMachine.machine_name}
                </span>
              </p>

            </div>

            <form
              onSubmit={handleUploadDocument}
              className="space-y-5"
            >

              <div className="rounded-xl bg-gray-50 p-4">

                <p className="text-sm text-gray-500">
                  Machine Code
                </p>

                <p className="font-semibold text-gray-900">
                  {uploadMachine.machine_code}
                </p>

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Maintenance Document
                </label>

                <input
                  type="file"
                  onChange={(e) =>
                    setMaintenanceFile(
                      e.target.files?.[0] ||
                        null
                    )
                  }
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm"
                />

                {maintenanceFile && (
                  <p className="mt-2 text-xs text-gray-500">
                    Selected:{" "}
                    {maintenanceFile.name}
                  </p>
                )}

              </div>

              <div className="flex justify-end gap-3">

                <button
                  type="button"
                  onClick={() => {
                    setUploadMachine(null);
                    setMaintenanceFile(null);
                  }}
                  className="rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={uploading}
                  className="rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-700 disabled:opacity-60"
                >
                  {uploading
                    ? "Uploading..."
                    : "Upload Document"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

