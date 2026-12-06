import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function Analytics() {
  const [production, setProduction] = useState(null);
  const [quality, setQuality] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [machineUtilization, setMachineUtilization] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        productionResponse,
        qualityResponse,
        inventoryResponse,
        machineResponse,
      ] = await Promise.all([
        api.get("/analytics/production"),
        api.get("/analytics/quality"),
        api.get("/analytics/inventory"),
        api.get("/analytics/machine-utilization"),
      ]);

      setProduction(productionResponse.data);
      setQuality(qualityResponse.data);
      setInventory(inventoryResponse.data);
      setMachineUtilization(machineResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load analytics"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const getValue = (data, keys, fallback = "-") => {
    if (!data || typeof data !== "object") {
      return fallback;
    }

    for (const key of keys) {
      if (
        data[key] !== undefined &&
        data[key] !== null
      ) {
        return data[key];
      }
    }

    return fallback;
  };

  const formatNumber = (value) => {
    if (typeof value === "number") {
      return value.toLocaleString();
    }

    return value;
  };

  const formatPercentage = (value) => {
    if (typeof value === "number") {
      return `${value}%`;
    }

    return value;
  };

  /*
   * Machine analytics helpers
   * Backend response:
   *
   * {
   *   machines: [...],
   *   total_machines: 5
   * }
   */

  const machines = Array.isArray(machineUtilization?.machines)
    ? machineUtilization.machines
    : [];

  const availableMachines = machines.filter(
    (machine) =>
      String(machine.status).toLowerCase() === "available"
  ).length;

  const assignedMinutes = machines.reduce(
    (total, machine) =>
      total + Number(machine.assigned_minutes || 0),
    0
  );

  if (loading) {
    return (
      <div className="p-6">
        <div className="bg-white rounded-xl border shadow-sm p-8 text-center text-gray-500">
          Loading analytics...
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Analytics
          </h1>

          <p className="text-gray-500 mt-1">
            Production, quality, inventory and machine
            utilization analytics.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
        >
          Refresh Analytics
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-100 border border-red-300 px-4 py-3 text-red-700">
          {Array.isArray(error)
            ? error.map((item, index) => (
                <div key={index}>
                  {item.msg || "Validation error"}
                </div>
              ))
            : error}
        </div>
      )}

      {/* ===================================================== */}
      {/* Production Analytics */}
      {/* ===================================================== */}

      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-800">
            Production Analytics
          </h2>
        </div>

        <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">

          <StatCard
            title="Total Batches"
            value={formatNumber(
              getValue(production, [
                "total_batches",
                "batches",
              ])
            )}
          />

          <StatCard
            title="Planned Quantity"
            value={formatNumber(
              getValue(production, [
                "planned_quantity",
                "total_planned",
                "planned",
              ])
            )}
          />

          <StatCard
            title="Produced Quantity"
            value={formatNumber(
              getValue(production, [
                "produced_quantity",
                "total_produced",
                "produced",
              ])
            )}
          />

          <StatCard
            title="Rejected Quantity"
            value={formatNumber(
              getValue(production, [
                "rejected_quantity",
                "total_rejected",
                "rejected",
              ])
            )}
          />

          <StatCard
            title="Good Quantity"
            value={formatNumber(
              getValue(production, [
                "good_quantity",
                "total_good",
                "good",
              ])
            )}
          />

          <StatCard
            title="Yield"
            value={formatPercentage(
              getValue(production, [
                "yield_percentage",
                "yield",
              ])
            )}
          />

          <StatCard
            title="Defect Rate"
            value={formatPercentage(
              getValue(production, [
                "defect_percentage",
                "defect_rate",
              ])
            )}
          />

          <StatCard
            title="Approved"
            value={formatNumber(
              getValue(production, [
                "approved",
                "approved_batches",
              ])
            )}
          />

        </div>
      </div>

      {/* ===================================================== */}
      {/* Quality Analytics */}
      {/* ===================================================== */}

      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-800">
            Quality Analytics
          </h2>
        </div>

        <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">

          <StatCard
            title="Inspections"
            value={formatNumber(
              getValue(quality, [
                "total_inspections",
                "inspections",
              ])
            )}
          />

          <StatCard
            title="Passed"
            value={formatNumber(
              getValue(quality, [
                "passed",
                "pass_count",
                "passed_inspections",
              ])
            )}
          />

          <StatCard
            title="Failed"
            value={formatNumber(
              getValue(quality, [
                "failed",
                "fail_count",
                "failed_inspections",
              ])
            )}
          />

          <StatCard
            title="Pass Rate"
            value={formatPercentage(
              getValue(quality, [
                "pass_percentage",
                "pass_rate",
              ])
            )}
          />

        </div>
      </div>

      {/* ===================================================== */}
      {/* Inventory Analytics */}
      {/* ===================================================== */}

      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-800">
            Inventory Analytics
          </h2>
        </div>

        <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">

          {/* Total Materials */}
          <StatCard
            title="Materials"
            value={formatNumber(
              getValue(inventory, [
                "total_materials",
                "materials",
              ])
            )}
          />

          {/* Low Stock */}
          <StatCard
            title="Low Stock"
            value={formatNumber(
              getValue(inventory, [
                "low_stock_material_count",
                "low_stock_count",
                "low_stock",
              ])
            )}
          />

          {/* Transactions */}
          <StatCard
            title="Transactions"
            value={formatNumber(
              getValue(inventory, [
                "total_inventory_transactions",
                "total_transactions",
                "transactions",
              ])
            )}
          />

          {/* Total Stock */}
          <StatCard
            title="Total Stock"
            value={formatNumber(
              getValue(
                inventory,
                [
                  "total_stock",
                  "stock_quantity",
                ],
                "N/A"
              )
            )}
          />

        </div>
      </div>

      {/* ===================================================== */}
      {/* Machine Utilization */}
      {/* ===================================================== */}

      <div className="bg-white rounded-xl shadow-sm border">

        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-800">
            Machine Utilization
          </h2>
        </div>

        <div className="p-6">

          {/* Machine Summary */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">

            <StatCard
              title="Machines"
              value={formatNumber(
                getValue(machineUtilization, [
                  "total_machines",
                ])
              )}
            />

            <StatCard
              title="Available Machines"
              value={formatNumber(
                availableMachines
              )}
            />

            <StatCard
              title="Assigned Minutes"
              value={formatNumber(
                assignedMinutes
              )}
            />

          </div>

          {/* Machine Table */}
          {machines.length === 0 ? (

            <p className="text-gray-500">
              No machine utilization data found.
            </p>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead className="bg-gray-50">

                  <tr>

                    <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                      Machine
                    </th>

                    <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                      Code
                    </th>

                    <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                      Status
                    </th>

                    <th className="text-left px-6 py-3 text-sm font-semibold text-gray-600">
                      Assigned Minutes
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {machines.map(
                    (machine, index) => (

                      <tr
                        key={
                          machine.machine_id ||
                          index
                        }
                        className="border-t hover:bg-gray-50"
                      >

                        {/* Machine Name */}
                        <td className="px-6 py-4 font-medium text-gray-800">
                          {machine.machine_name || "-"}
                        </td>

                        {/* Machine Code */}
                        <td className="px-6 py-4 text-gray-600">
                          {machine.machine_code || "-"}
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">

                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              String(
                                machine.status
                              ).toLowerCase() ===
                              "available"
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {machine.status || "-"}
                          </span>

                        </td>

                        {/* Assigned Minutes */}
                        <td className="px-6 py-4">
                          {formatNumber(
                            Number(
                              machine.assigned_minutes || 0
                            )
                          )}
                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </div>
  );
}


/* ========================================================= */
/* Stat Card Component */
/* ========================================================= */

function StatCard({ title, value }) {
  return (
    <div className="border rounded-lg p-4 bg-gray-50">

      <p className="text-sm text-gray-500">
        {title}
      </p>

      <p className="text-2xl font-bold text-gray-800 mt-2">
        {value}
      </p>

    </div>
  );
}