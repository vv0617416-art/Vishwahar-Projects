import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  Award,
  CreditCard,
  IndianRupee,
  UserCheck,
} from "lucide-react";

import api from "../../services/api";
import DashboardCard from "../../components/DashboardCard";
import RecentActivity from "../../components/RecentActivity";
import RevenueChart from "../../components/RevenueChart";
import EnrollmentChart from "../../components/EnrollmentChart";
import RecentStudents from "../../components/RecentStudents";
import RecentPayments from "../../components/RecentPayments";
function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get("/dashboard/admin");
      setDashboard(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[70vh]">
        <h2 className="text-2xl font-bold">
          Loading Dashboard...
        </h2>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold text-slate-800">
          Welcome Admin 👋
        </h1>

        <p className="text-gray-500 mt-2">
          Smart Learning & Examination Management Dashboard
        </p>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

        <DashboardCard
          title="Students"
          value={dashboard?.total_students || 0}
          icon={Users}
          color="bg-blue-600"
        />

        <DashboardCard
          title="Instructors"
          value={dashboard?.total_instructors || 0}
          icon={UserCheck}
          color="bg-green-600"
        />

        <DashboardCard
          title="Courses"
          value={dashboard?.total_courses || 0}
          icon={BookOpen}
          color="bg-purple-600"
        />

        <DashboardCard
          title="Enrollments"
          value={dashboard?.total_enrollments || 0}
          icon={GraduationCap}
          color="bg-orange-500"
        />

        <DashboardCard
          title="Assignments"
          value={dashboard?.total_assignments || 0}
          icon={ClipboardList}
          color="bg-pink-600"
        />

        <DashboardCard
          title="Certificates"
          value={dashboard?.total_certificates || 0}
          icon={Award}
          color="bg-yellow-500"
        />

        <DashboardCard
          title="Payments"
          value={dashboard?.completed_payments || 0}
          icon={CreditCard}
          color="bg-cyan-600"
        />

        <DashboardCard
          title="Revenue"
          value={`₹ ${dashboard?.total_revenue || 0}`}
          icon={IndianRupee}
          color="bg-emerald-600"
        />

      </div>

      {/* System Overview */}
      <div className="bg-white rounded-2xl shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-4">
          System Overview
        </h2>

        <p className="text-gray-600 leading-7">
          Welcome to the Smart Learning & Examination Management
          System. Use the sidebar to manage users, courses,
          lessons, enrollments, quizzes, assignments,
          certificates, payments, and reports.
        </p>
      </div>

      {/* Recent Activity & Quick Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <RecentActivity />

        <div className="bg-white rounded-2xl shadow-md p-6">

          <h2 className="text-2xl font-semibold mb-6">
            Quick Statistics
          </h2>

          <div className="space-y-4">

            <div className="flex justify-between border-b pb-3">
              <span>Total Students</span>
              <span className="font-bold">
                {dashboard?.total_students || 0}
              </span>
            </div>

            <div className="flex justify-between border-b pb-3">
              <span>Total Instructors</span>
              <span className="font-bold">
                {dashboard?.total_instructors || 0}
              </span>
            </div>

            <div className="flex justify-between border-b pb-3">
              <span>Total Courses</span>
              <span className="font-bold">
                {dashboard?.total_courses || 0}
              </span>
            </div>

            <div className="flex justify-between border-b pb-3">
              <span>Total Enrollments</span>
              <span className="font-bold">
                {dashboard?.total_enrollments || 0}
              </span>
            </div>

            <div className="flex justify-between border-b pb-3">
              <span>Assignments</span>
              <span className="font-bold">
                {dashboard?.total_assignments || 0}
              </span>
            </div>

            <div className="flex justify-between border-b pb-3">
              <span>Certificates</span>
              <span className="font-bold">
                {dashboard?.total_certificates || 0}
              </span>
            </div>

            <div className="flex justify-between border-b pb-3">
              <span>Completed Payments</span>
              <span className="font-bold">
                {dashboard?.completed_payments || 0}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Total Revenue</span>
              <span className="font-bold text-green-600">
                ₹ {dashboard?.total_revenue || 0}
              </span>
            </div>

          </div>

        </div>

      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart />
        <EnrollmentChart />
      </div>

      {/* Recent Students */}
      <RecentStudents />

      {/* Recent Payments */}
      <RecentPayments />

    </div>
  );
}

export default AdminDashboard;