import {
  LuLayoutDashboard,
  LuBuilding2,
  LuWarehouse,
  LuUsers,
  LuTruck,
  LuPackage,
  LuClipboardList,
  LuShoppingCart,
  LuArrowLeftRight,
  LuCreditCard,
} from "react-icons/lu";

export const NAV_ITEMS = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: LuLayoutDashboard,
    roles: ["organization_admin", "sales_executive"],
  },
  {
    to: "/organizations",
    label: "Organizations",
    icon: LuBuilding2,
    roles: ["organization_admin"],
  },
  {
    to: "/warehouses",
    label: "Warehouses",
    icon: LuWarehouse,
    roles: ["organization_admin", "warehouse_manager"],
  },
  {
    to: "/employees",
    label: "Employees",
    icon: LuUsers,
    roles: ["organization_admin"],
  },
  {
    to: "/suppliers",
    label: "Suppliers",
    icon: LuTruck,
    roles: ["organization_admin"],
  },
  {
    to: "/products",
    label: "Products",
    icon: LuPackage,
    roles: ["organization_admin", "warehouse_manager"],
  },
  {
    to: "/purchase-orders",
    label: "Purchase Orders",
    icon: LuClipboardList,
    roles: ["organization_admin", "warehouse_manager", "supplier"],
  },
  {
    to: "/sales-orders",
    label: "Sales Orders",
    icon: LuShoppingCart,
    roles: ["organization_admin", "sales_executive"],
  },
  {
    to: "/stock-transfers",
    label: "Stock Transfers",
    icon: LuArrowLeftRight,
    roles: ["organization_admin", "warehouse_manager"],
  },
  {
    to: "/payments",
    label: "Payments",
    icon: LuCreditCard,
    roles: ["organization_admin", "sales_executive"],
  },
];

export function navForRole(role) {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}

export function defaultRouteForRole(role) {
  const first = navForRole(role)[0];
  return first ? first.to : "/login";
}
