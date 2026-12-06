import { useEffect, useState } from "react";
import {
  getAdminDashboard,
  getManagerDashboard,
  getTenantDashboard,
  getOwnerDashboard,
} from "../../services/dashboardService";

import {
  Building2,
  FileText,
  CreditCard,
  Users,
  Wrench,
  IndianRupee,
} from "lucide-react";

import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import MainLayout from "../../layouts/MainLayout";

const revenueData = [
  { month: "Jan", revenue: 50000 },
  { month: "Feb", revenue: 65000 },
  { month: "Mar", revenue: 45000 },
  { month: "Apr", revenue: 70000 },
  { month: "May", revenue: 55000 },
  { month: "Jun", revenue: 80000 },
];

const propertyStatusData = [
  { name: "Available", value: 15 },
  { name: "Occupied", value: 8 },
  { name: "Maintenance", value: 2 },
];

const COLORS = [
  "#3B82F6",
  "#22C55E",
  "#EF4444",
];

const Dashboard = () => {

  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {

      const role = localStorage.getItem("role");

      let response;

      if (role === "admin") {
        response = await getAdminDashboard();
      }
      else if (role === "property_manager") {
        response = await getManagerDashboard();
      }
      else if (role === "tenant") {
        response = await getTenantDashboard();
      }
      else if (role === "owner") {
        response = await getOwnerDashboard();
      }

      setDashboardData(response.data);

    } catch (error) {
      console.error(error);
    }
  };

  const cards = dashboardData
    ? [
        {
          title: "Total Users",
          value: dashboardData.total_users,
          icon: <Users size={30} />,
          color: "bg-purple-500",
        },
        {
          title: "Total Properties",
          value: dashboardData.total_properties,
          icon: <Building2 size={30} />,
          color: "bg-blue-500",
        },
        {
          title: "Total Leases",
          value: dashboardData.total_leases,
          icon: <FileText size={30} />,
          color: "bg-green-500",
        },
        {
          title: "Applications",
          value: dashboardData.total_applications,
          icon: <FileText size={30} />,
          color: "bg-yellow-500",
        },
        {
          title: "Payments",
          value: dashboardData.total_payments,
          icon: <CreditCard size={30} />,
          color: "bg-indigo-500",
        },
        {
          title: "Maintenance",
          value: dashboardData.total_maintenance_requests,
          icon: <Wrench size={30} />,
          color: "bg-red-500",
        },
      ]
    : [];

  if (!dashboardData) {
    return (
      <MainLayout>
        <h2 className="text-2xl font-bold">
          Loading Dashboard...
        </h2>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <h1 className="text-3xl font-bold mb-8">
        Dashboard
      </h1>

      {/* Summary Cards */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

        {cards.map((card, index) => (

          <div
            key={index}
            className={`${card.color} text-white rounded-xl p-6 shadow-lg`}
          >

            <div className="flex justify-between items-center">

              <div>

                <h2 className="text-lg font-semibold">
                  {card.title}
                </h2>

                <p className="text-3xl font-bold mt-3">
                  {card.value}
                </p>

              </div>

              {card.icon}

            </div>

          </div>

        ))}

      </div>

      {/* Recent Activities & Quick Actions */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">

        {/* Recent Activities */}

        <div className="bg-white rounded-xl shadow-lg p-6">

          <h2 className="text-xl font-bold mb-4">
            Recent Activities
          </h2>

          <div className="space-y-4">

            <div className="border-b pb-3">
              <p className="font-semibold">
                Property Added
              </p>

              <p className="text-gray-500 text-sm">
                Luxury Villa added successfully.
              </p>
            </div>

            <div className="border-b pb-3">
              <p className="font-semibold">
                Lease Created
              </p>

              <p className="text-gray-500 text-sm">
                Lease #12 created.
              </p>
            </div>

            <div className="border-b pb-3">
              <p className="font-semibold">
                Payment Received
              </p>

              <p className="text-gray-500 text-sm">
                ₹25,000 rent payment received.
              </p>
            </div>

            <div>
              <p className="font-semibold">
                Maintenance Request
              </p>

              <p className="text-gray-500 text-sm">
                Water leakage complaint submitted.
              </p>
            </div>

          </div>

        </div>

        {/* Quick Actions */}

        <div className="bg-white rounded-xl shadow-lg p-6">

          <h2 className="text-xl font-bold mb-4">
            Quick Actions
          </h2>

          <div className="grid grid-cols-2 gap-4">

            <button className="bg-blue-600 text-white rounded-lg p-4 hover:bg-blue-700 transition">
              Add Property
            </button>

            <button className="bg-green-600 text-white rounded-lg p-4 hover:bg-green-700 transition">
              Create Lease
            </button>

            <button className="bg-yellow-500 text-white rounded-lg p-4 hover:bg-yellow-600 transition">
              Receive Payment
            </button>

            <button className="bg-red-600 text-white rounded-lg p-4 hover:bg-red-700 transition">
              Maintenance
            </button>

          </div>

        </div>

      </div>

      {/* Charts Section */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">

        {/* Revenue Chart */}

        <div className="bg-white rounded-xl shadow-lg p-6">

          <h2 className="text-xl font-bold mb-6">
            Monthly Revenue
          </h2>

          <ResponsiveContainer width="100%" height={300}>

            <BarChart data={revenueData}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="month" />

              <YAxis />

              <Tooltip />

              <Bar
                dataKey="revenue"
                fill="#2563eb"
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

        {/* Property Status */}

        <div className="bg-white rounded-xl shadow-lg p-6">

          <h2 className="text-xl font-bold mb-6">
            Property Status
          </h2>

          <ResponsiveContainer width="100%" height={300}>

            <PieChart>

              <Pie
                data={propertyStatusData}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                label
              >

                {propertyStatusData.map((entry, index) => (

                  <Cell
                    key={index}
                    fill={COLORS[index % COLORS.length]}
                  />

                ))}

              </Pie>

              <Tooltip />

            </PieChart>

          </ResponsiveContainer>

        </div>

      </div>

    </MainLayout>
  );
};

export default Dashboard;