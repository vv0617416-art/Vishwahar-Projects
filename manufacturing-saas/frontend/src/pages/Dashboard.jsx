import { useEffect, useState } from "react";

import {
  Factory,
  ShieldCheck,
  Boxes,
  AlertTriangle,
  ArrowUpRight,
  ClipboardCheck,
  Settings,
  RefreshCw,
  Activity,
} from "lucide-react";

import api from "../api/axios";


export default function Dashboard() {
  // ==========================================
  // STATE
  // ==========================================

  const [production, setProduction] = useState({});
  const [quality, setQuality] = useState({});
  const [inventory, setInventory] = useState({});
  const [machineUtilization, setMachineUtilization] =
    useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // ==========================================
  // LOAD DASHBOARD DATA
  // ==========================================

  const loadDashboard = async () => {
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

      setProduction(
        productionResponse.data || {}
      );

      setQuality(
        qualityResponse.data || {}
      );

      setInventory(
        inventoryResponse.data || {}
      );

      setMachineUtilization(
        machineResponse.data || {}
      );
    } catch (err) {
      console.error(
        "Dashboard API Error:",
        err
      );

      setError(
        err.response?.data?.detail ||
          "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };


  // ==========================================
  // LOAD ON PAGE OPEN
  // ==========================================

  useEffect(() => {
    loadDashboard();
  }, []);


  // ==========================================
  // PRODUCTION VALUES
  // ==========================================

  const plannedProduction =
    Number(
      production?.planned_quantity || 0
    );

  const totalProduction =
    Number(
      production?.produced_quantity || 0
    );

  const rejectedUnits =
    Number(
      production?.rejected_quantity || 0
    );

  const goodQuantity =
    Number(
      production?.good_quantity || 0
    );

  const productionYield =
    Number(
      production?.yield_percentage || 0
    );

  const defectRate =
    Number(
      production?.defect_rate_percentage || 0
    );

  const totalBatches =
    Number(
      production?.total_batches || 0
    );

  const inProgressBatches =
    Number(
      production?.in_progress_batches || 0
    );

  const completedBatches =
    Number(
      production?.completed_batches || 0
    );

  const approvedBatches =
    Number(
      production?.approved_batches || 0
    );


  // ==========================================
  // QUALITY VALUES
  // ==========================================

  const totalInspections =
    Number(
      quality?.total_inspections || 0
    );

  const inspectionsPassed =
    Number(
      quality?.passed_inspections || 0
    );

  const inspectionsFailed =
    Number(
      quality?.failed_inspections || 0
    );

  const qualityPassRate =
    Number(
      quality?.pass_percentage || 0
    );

  const qualityFailRate =
    Number(
      quality?.fail_percentage || 0
    );


  // ==========================================
  // INVENTORY VALUES
  // ==========================================

  const materialCount =
    Number(
      inventory?.total_materials || 0
    );

  const lowStockCount =
    Number(
      inventory?.low_stock_material_count || 0
    );

  const transactionCount =
    Number(
      inventory?.total_inventory_transactions || 0
    );

  const lowStockMaterials =
    Array.isArray(
      inventory?.low_stock_materials
    )
      ? inventory.low_stock_materials
      : [];


  // ==========================================
  // MACHINE VALUES
  // ==========================================

  const machineList =
    Array.isArray(
      machineUtilization?.machines
    )
      ? machineUtilization.machines
      : [];

  const machineCount =
    Number(
      machineUtilization?.total_machines ||
        machineList.length ||
        0
    );

  const totalAssignedMinutes =
    machineList.reduce(
      (total, machine) =>
        total +
        Number(
          machine?.assigned_minutes || 0
        ),
      0
    );


  // ==========================================
  // QUICK ACCESS
  // ==========================================

  const quickAccess = [
    {
      title: "Production Orders",
      description:
        "Manage production orders",
      icon: ClipboardCheck,
      path: "/production-orders",
    },

    {
      title: "Production Batches",
      description:
        "Track production batches",
      icon: Factory,
      path: "/production-batches",
    },

    {
      title: "Quality Inspections",
      description:
        "Monitor quality checks",
      icon: ShieldCheck,
      path: "/quality-inspections",
    },

    {
      title: "Inventory",
      description:
        "Manage material inventory",
      icon: Boxes,
      path: "/inventory",
    },
  ];


  // ==========================================
  // STAT CARDS
  // ==========================================

  const stats = [
    {
      title: "Total Production",
      value: loading
        ? "..."
        : totalProduction,
      subtitle: "Units produced",
      icon: Factory,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },

    {
      title: "Quality Pass Rate",
      value: loading
        ? "..."
        : `${qualityPassRate.toFixed(0)}%`,
      subtitle: "Inspections passed",
      icon: ShieldCheck,
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
    },

    {
      title: "Raw Materials",
      value: loading
        ? "..."
        : materialCount,
      subtitle: "Materials tracked",
      icon: Boxes,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    },

    {
      title: "Rejected Units",
      value: loading
        ? "..."
        : rejectedUnits,
      subtitle: "Rejected production",
      icon: AlertTriangle,
      iconBg: "bg-amber-100",
      iconColor: "text-amber-600",
    },
  ];


  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="space-y-8">

      {/* ======================================
          HEADER
      ======================================= */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
            Workspace
          </p>

          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manufacturing production and quality overview.
          </p>
        </div>


        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={
              loading
                ? "animate-spin"
                : ""
            }
          />

          Refresh
        </button>

      </div>


      {/* ======================================
          ERROR
      ======================================= */}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}


      {/* ======================================
          HERO
      ======================================= */}

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 to-purple-700 p-8 text-white shadow-lg">

        <div className="relative z-10 max-w-3xl">

          <p className="text-sm font-semibold uppercase tracking-wide text-blue-100">
            Manufacturing Overview
          </p>

          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Welcome to your dashboard
          </h2>

          <p className="mt-3 max-w-2xl text-blue-100">
            Monitor production, quality, machines and
            inventory operations from one workspace.
          </p>

        </div>


        <div className="absolute right-8 top-1/2 hidden -translate-y-1/2 rounded-3xl bg-white/15 p-6 sm:block">
          <Factory size={55} />
        </div>

      </div>


      {/* ======================================
          PRODUCTION OVERVIEW
      ======================================= */}

      <div>

        <div className="mb-5 flex items-end justify-between">

          <div>

            <h2 className="text-xl font-bold text-slate-900">
              Production Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Current manufacturing summary
            </p>

          </div>

          <span className="hidden text-sm font-medium text-blue-600 sm:block">
            Live API Data
          </span>

        </div>


        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

          {stats.map((stat) => {

            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >

                <div className="flex items-start justify-between">

                  <div
                    className={`rounded-xl p-3 ${stat.iconBg} ${stat.iconColor}`}
                  >
                    <Icon size={23} />
                  </div>

                  <ArrowUpRight
                    size={19}
                    className="text-slate-300 transition group-hover:text-blue-500"
                  />

                </div>


                <div className="mt-6">

                  <p className="text-sm text-slate-500">
                    {stat.title}
                  </p>

                  <p className="mt-1 text-3xl font-bold text-slate-900">
                    {stat.value}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {stat.subtitle}
                  </p>

                </div>

              </div>
            );
          })}

        </div>

      </div>


      {/* ======================================
          PRODUCTION & QUALITY DETAILS
      ======================================= */}

      <div className="grid gap-6 lg:grid-cols-2">

        {/* ====================================
            PRODUCTION DETAILS
        ===================================== */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Factory size={22} />
            </div>

            <div>

              <h3 className="font-bold text-slate-900">
                Production Details
              </h3>

              <p className="text-sm text-slate-500">
                Current production performance
              </p>

            </div>

          </div>


          <div className="mt-6 grid grid-cols-2 gap-4">

            <div className="rounded-xl bg-slate-50 p-4">

              <p className="text-xs text-slate-500">
                Planned
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-900">
                {plannedProduction}
              </p>

            </div>


            <div className="rounded-xl bg-slate-50 p-4">

              <p className="text-xs text-slate-500">
                Produced
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-900">
                {totalProduction}
              </p>

            </div>


            <div className="rounded-xl bg-slate-50 p-4">

              <p className="text-xs text-slate-500">
                Good Quantity
              </p>

              <p className="mt-1 text-2xl font-bold text-emerald-600">
                {goodQuantity}
              </p>

            </div>


            <div className="rounded-xl bg-slate-50 p-4">

              <p className="text-xs text-slate-500">
                Rejected
              </p>

              <p className="mt-1 text-2xl font-bold text-red-600">
                {rejectedUnits}
              </p>

            </div>


            <div className="rounded-xl bg-slate-50 p-4">

              <p className="text-xs text-slate-500">
                Yield
              </p>

              <p className="mt-1 text-2xl font-bold text-emerald-600">
                {productionYield.toFixed(0)}%
              </p>

            </div>


            <div className="rounded-xl bg-slate-50 p-4">

              <p className="text-xs text-slate-500">
                Defect Rate
              </p>

              <p className="mt-1 text-2xl font-bold text-amber-600">
                {defectRate.toFixed(0)}%
              </p>

            </div>

          </div>


          <div className="mt-5 grid grid-cols-2 gap-4">

            <div className="rounded-xl bg-blue-50 p-4">

              <p className="text-xs text-blue-600">
                Total Batches
              </p>

              <p className="mt-1 text-xl font-bold text-blue-700">
                {totalBatches}
              </p>

            </div>


            <div className="rounded-xl bg-emerald-50 p-4">

              <p className="text-xs text-emerald-600">
                Approved Batches
              </p>

              <p className="mt-1 text-xl font-bold text-emerald-700">
                {approvedBatches}
              </p>

            </div>

          </div>

        </div>


        {/* ====================================
            QUALITY DETAILS
        ===================================== */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <ShieldCheck size={22} />
            </div>

            <div>

              <h3 className="font-bold text-slate-900">
                Quality Overview
              </h3>

              <p className="text-sm text-slate-500">
                Current inspection performance
              </p>

            </div>

          </div>


          <div className="mt-6">

            <div className="flex items-end justify-between">

              <div>

                <p className="text-sm text-slate-500">
                  Pass Rate
                </p>

                <p className="mt-1 text-3xl font-bold text-emerald-600">
                  {qualityPassRate.toFixed(0)}%
                </p>

              </div>

              <Activity
                size={30}
                className="text-emerald-500"
              />

            </div>


            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">

              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{
                  width: `${Math.min(
                    Math.max(
                      qualityPassRate,
                      0
                    ),
                    100
                  )}%`,
                }}
              />

            </div>


            <div className="mt-5 grid grid-cols-3 gap-3">

              <div className="rounded-xl bg-slate-50 p-3">

                <p className="text-xs text-slate-500">
                  Total
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  {totalInspections}
                </p>

              </div>


              <div className="rounded-xl bg-emerald-50 p-3">

                <p className="text-xs text-emerald-600">
                  Passed
                </p>

                <p className="mt-1 text-xl font-bold text-emerald-700">
                  {inspectionsPassed}
                </p>

              </div>


              <div className="rounded-xl bg-red-50 p-3">

                <p className="text-xs text-red-600">
                  Failed
                </p>

                <p className="mt-1 text-xl font-bold text-red-700">
                  {inspectionsFailed}
                </p>

              </div>

            </div>


            <div className="mt-4 rounded-xl bg-slate-50 p-4">

              <div className="flex items-center justify-between">

                <span className="text-sm text-slate-500">
                  Fail Rate
                </span>

                <span className="font-semibold text-red-600">
                  {qualityFailRate.toFixed(0)}%
                </span>

              </div>

            </div>

          </div>

        </div>

      </div>


      {/* ======================================
          INVENTORY + MACHINES
      ======================================= */}

      <div className="grid gap-6 lg:grid-cols-2">

        {/* ====================================
            INVENTORY
        ===================================== */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <Boxes size={22} />
            </div>

            <div>

              <h3 className="font-bold text-slate-900">
                Inventory Overview
              </h3>

              <p className="text-sm text-slate-500">
                Material inventory status
              </p>

            </div>

          </div>


          <div className="mt-6 grid grid-cols-3 gap-3">

            <div className="rounded-xl bg-slate-50 p-4">

              <p className="text-xs text-slate-500">
                Materials
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-900">
                {materialCount}
              </p>

            </div>


            <div className="rounded-xl bg-amber-50 p-4">

              <p className="text-xs text-amber-600">
                Low Stock
              </p>

              <p className="mt-1 text-2xl font-bold text-amber-700">
                {lowStockCount}
              </p>

            </div>


            <div className="rounded-xl bg-blue-50 p-4">

              <p className="text-xs text-blue-600">
                Transactions
              </p>

              <p className="mt-1 text-2xl font-bold text-blue-700">
                {transactionCount}
              </p>

            </div>

          </div>


          {/* LOW STOCK MATERIALS */}

          {lowStockMaterials.length > 0 && (
            <div className="mt-5">

              <p className="mb-3 text-sm font-semibold text-slate-700">
                Low Stock Materials
              </p>

              <div className="space-y-2">

                {lowStockMaterials
                  .slice(0, 5)
                  .map((material) => (
                    <div
                      key={material.material_id}
                      className="flex items-center justify-between rounded-xl bg-amber-50 px-4 py-3"
                    >

                      <div>

                        <p className="text-sm font-semibold text-slate-800">
                          {material.name}
                        </p>

                        <p className="text-xs text-slate-500">
                          {material.material_code}
                        </p>

                      </div>

                      <div className="text-right">

                        <p className="text-sm font-bold text-amber-700">
                          {material.current_stock}
                        </p>

                        <p className="text-xs text-slate-500">
                          Min: {material.minimum_stock}
                        </p>

                      </div>

                    </div>
                  ))}

              </div>

            </div>
          )}

        </div>


        {/* ====================================
            MACHINES
        ===================================== */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <Settings size={22} />
            </div>

            <div>

              <h3 className="font-bold text-slate-900">
                Machine Utilization
              </h3>

              <p className="text-sm text-slate-500">
                Production machine overview
              </p>

            </div>

          </div>


          <div className="mt-6 flex items-center justify-between rounded-xl bg-slate-50 p-5">

            <div>

              <p className="text-sm text-slate-500">
                Total Machines
              </p>

              <p className="mt-1 text-3xl font-bold text-slate-900">
                {machineCount}
              </p>

            </div>

            <div className="rounded-full bg-indigo-100 p-4 text-indigo-600">
              <Settings size={26} />
            </div>

          </div>


          <div className="mt-4 rounded-xl bg-blue-50 p-4">

            <p className="text-xs text-blue-600">
              Total Assigned Time
            </p>

            <p className="mt-1 text-2xl font-bold text-blue-700">
              {totalAssignedMinutes} minutes
            </p>

          </div>


          {machineList.length > 0 && (
            <div className="mt-5 space-y-2">

              {machineList
                .slice(0, 5)
                .map((machine) => (
                  <div
                    key={machine.machine_id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                  >

                    <div>

                      <p className="text-sm font-semibold text-slate-800">
                        {machine.machine_name}
                      </p>

                      <p className="text-xs text-slate-500">
                        {machine.machine_code}
                      </p>

                    </div>

                    <div className="text-right">

                      <p className="text-sm font-bold text-indigo-600">
                        {machine.assigned_minutes} min
                      </p>

                      <p className="text-xs text-slate-500">
                        {machine.status}
                      </p>

                    </div>

                  </div>
                ))}

            </div>
          )}

        </div>

      </div>


      {/* ======================================
          QUICK ACCESS
      ======================================= */}

      <div>

        <div className="mb-5">

          <h2 className="text-xl font-bold text-slate-900">
            Quick Access
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Navigate to your frequently used modules
          </p>

        </div>


        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

          {quickAccess.map((item) => {

            const Icon = item.icon;

            return (
              <a
                key={item.path}
                href={item.path}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
              >

                <div className="flex items-start justify-between">

                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Icon size={22} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-300 group-hover:text-blue-500"
                  />

                </div>


                <h3 className="mt-5 font-bold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {item.description}
                </p>

              </a>
            );
          })}

        </div>

      </div>

    </div>
  );
}