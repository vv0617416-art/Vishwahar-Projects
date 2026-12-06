import { useEffect, useState } from "react";
import {
  BookOpen,
  ClipboardList,
  Award,
  CreditCard,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

function StudentDashboard() {
  const [stats, setStats] = useState({
    courses: 0,
    assignments: 0,
    certificates: 0,
    payments: 0,
  });

  const [activities, setActivities] = useState([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [
        dashboardRes,
        paymentRes,
        courseRes,
        certificateRes,
      ] = await Promise.all([
        api.get("/dashboard/student"),
        api.get("/payments/my"),
        api.get("/enrollments/my-courses"),
        api.get("/certificates/"),
      ]);

      const dashboard = dashboardRes.data || {};
      const payments = paymentRes.data || [];
      const courses = courseRes.data || [];
      const certificates = certificateRes.data || [];

      const totalPaid = payments.reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      );

      setStats({
        courses:
          dashboard.total_courses ??
          courses.length,

        assignments:
          dashboard.total_assignments ?? 0,

        certificates:
          dashboard.total_certificates ??
          certificates.length,

        payments: totalPaid,
      });

      setActivities(
        dashboard.recent_activity ||
        dashboard.recent_activities ||
        []
      );
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
        "Failed to load dashboard"
      );
    }
  };

  const cards = [
    {
      title: "My Courses",
      value: stats.courses,
      icon: BookOpen,
      color: "bg-blue-500",
    },
    {
      title: "Assignments",
      value: stats.assignments,
      icon: ClipboardList,
      color: "bg-yellow-500",
    },
    {
      title: "Certificates",
      value: stats.certificates,
      icon: Award,
      color: "bg-green-500",
    },
    {
      title: "Payments",
      value: `₹${stats.payments}`,
      icon: CreditCard,
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Student Dashboard
        </h1>

        <p className="text-gray-500 mt-1">
          Welcome to your learning dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {cards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-white rounded-xl shadow-md p-6 flex items-center justify-between"
            >
              <div>
                <p className="text-gray-500">
                  {item.title}
                </p>

                <h2 className="text-3xl font-bold mt-2">
                  {item.value}
                </h2>
              </div>

              <div
                className={`${item.color} p-4 rounded-full text-white`}
              >
                <Icon size={28} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-2xl font-semibold mb-4">
          Recent Activity
        </h2>

        {activities.length > 0 ? (
          <div className="space-y-4">
            {activities.map((activity, index) => (
              <div
                key={index}
                className="border-b pb-3"
              >
                <p className="font-medium">
                  {activity.title || activity.message}
                </p>

                <span className="text-sm text-gray-500">
                  {activity.date || activity.created_at || "-"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">
            No recent activity.
          </p>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;