import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  Package,
  Boxes,
  Layers,
  Cog,
  ClipboardList,
  Factory,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Warehouse,
  ChartColumn,
  FileText,
  ChevronLeft,
} from "lucide-react";

import useAuth from "../hooks/useAuth";

// ==========================================
// ALL NAVIGATION ITEMS
// ==========================================

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
        roles: [
          "super_admin",
          "production_manager",
          "quality_manager",
          "inventory_manager",
          "operator",
        ],
      },
    ],
  },

  {
    title: "MANAGEMENT",
    items: [
      {
        name: "Users",
        path: "/users",
        icon: Users,
        roles: ["super_admin"],
      },

      {
        name: "Organizations",
        path: "/organizations",
        icon: Building2,
        roles: ["super_admin"],
      },

      {
        name: "Products",
        path: "/products",
        icon: Package,
        roles: [
          "super_admin",
          "production_manager",
          "quality_manager",
          "inventory_manager",
        ],
      },

      {
        name: "Raw Materials",
        path: "/materials",
        icon: Boxes,
        roles: [
          "super_admin",
          "inventory_manager",
          "production_manager",
        ],
      },

      {
        name: "Bill of Materials",
        path: "/bom",
        icon: Layers,
        roles: [
          "super_admin",
          "production_manager",
          "inventory_manager",
        ],
      },

      {
        name: "Machines",
        path: "/machines",
        icon: Cog,
        roles: [
          "super_admin",
          "production_manager",
        ],
      },
    ],
  },

  {
    title: "OPERATIONS",
    items: [
      {
        name: "Production Orders",
        path: "/production-orders",
        icon: ClipboardList,
        roles: [
          "super_admin",
          "production_manager",
          "operator",
        ],
      },

      {
        name: "Production Batches",
        path: "/production-batches",
        icon: Factory,
        roles: [
          "super_admin",
          "production_manager",
          "operator",
        ],
      },

      {
        name: "Quality Inspections",
        path: "/quality-inspections",
        icon: ShieldCheck,
        roles: [
          "super_admin",
          "quality_manager",
          "operator",
        ],
      },

      {
        name: "Quality Parameters",
        path: "/quality-parameters",
        icon: ClipboardList,
        roles: [
          "super_admin",
          "quality_manager",
        ],
      },

      {
        name: "Defects",
        path: "/defects",
        icon: AlertTriangle,
        roles: [
          "super_admin",
          "quality_manager",
          "operator",
        ],
      },

      {
        name: "Rework",
        path: "/rework",
        icon: RefreshCw,
        roles: [
          "super_admin",
          "quality_manager",
          "production_manager",
          "operator",
        ],
      },

      {
        name: "Inventory",
        path: "/inventory",
        icon: Warehouse,
        roles: [
          "super_admin",
          "inventory_manager",
          "production_manager",
        ],
      },
    ],
  },

  {
    title: "INSIGHTS",
    items: [
      {
        name: "Analytics",
        path: "/analytics",
        icon: ChartColumn,
        roles: [
          "super_admin",
          "production_manager",
          "quality_manager",
          "inventory_manager",
        ],
      },

      {
        name: "Reports",
        path: "/reports",
        icon: FileText,
        roles: [
          "super_admin",
          "production_manager",
          "quality_manager",
          "inventory_manager",
        ],
      },
    ],
  },
];

// ==========================================
// SIDEBAR
// ==========================================

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();

  const role = user?.role;

  // ==========================================
  // FILTER NAVIGATION BASED ON ROLE
  // ==========================================

  const filteredNavigation = navigation
    .map((section) => ({
      ...section,

      items: section.items.filter((item) =>
        item.roles.includes(role)
      ),
    }))
    .filter(
      (section) => section.items.length > 0
    );

  return (
    <>
      {/* ======================================
          MOBILE OVERLAY
      ======================================= */}

      {open && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* ======================================
          SIDEBAR
      ======================================= */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-950 text-slate-300 transition-transform duration-300 lg:translate-x-0 ${
          open
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >

        {/* ====================================
            LOGO
        ===================================== */}

        <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-6">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-600 p-2.5 text-white">
              <Factory size={24} />
            </div>

            <div>

              <h1 className="font-bold text-white">
                Manufacturing
              </h1>

              <p className="text-xs text-slate-400">
                Production Control
              </p>

            </div>

          </div>

          {/* MOBILE CLOSE */}

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <ChevronLeft size={20} />
          </button>

        </div>

        {/* ====================================
            USER ROLE
        ===================================== */}

        <div className="border-b border-white/10 px-4 py-4">

          <div className="rounded-xl bg-white/5 px-3 py-3">

            <p className="text-xs text-slate-500">
              Logged in as
            </p>

            <p className="mt-1 truncate text-sm font-semibold text-white">
              {user?.name || user?.email || "User"}
            </p>

            <p className="mt-1 text-xs font-medium capitalize text-blue-400">
              {role
                ? role.replaceAll("_", " ")
                : "Loading..."}
            </p>

          </div>

        </div>

        {/* ====================================
            NAVIGATION
        ===================================== */}

        <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-6">

          {filteredNavigation.map(
            (section) => (
              <div key={section.title}>

                <p className="mb-3 px-3 text-[11px] font-bold tracking-[0.18em] text-slate-500">
                  {section.title}
                </p>

                <div className="space-y-1">

                  {section.items.map(
                    (item) => {

                      const Icon = item.icon;

                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          end={
                            item.path === "/"
                          }
                          onClick={onClose}
                          className={({
                            isActive,
                          }) =>
                            `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                              isActive
                                ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                                : "text-slate-400 hover:bg-white/5 hover:text-white"
                            }`
                          }
                        >
                          <Icon size={18} />

                          <span>
                            {item.name}
                          </span>
                        </NavLink>
                      );
                    }
                  )}

                </div>

              </div>
            )
          )}

        </nav>

        {/* ====================================
            FOOTER
        ===================================== */}

        <div className="shrink-0 border-t border-white/10 p-4">

          <div className="rounded-xl bg-white/5 p-3">

            <p className="text-sm font-semibold text-white">
              Manufacturing SaaS
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Production & Quality Control
            </p>

          </div>

        </div>

      </aside>
    </>
  );
}