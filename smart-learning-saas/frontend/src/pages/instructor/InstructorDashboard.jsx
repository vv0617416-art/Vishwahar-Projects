import { useEffect, useState } from "react";
import {
  BookOpen,
  Users,
  ClipboardList,
  Award,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../services/api";

function InstructorDashboard() {
  const [stats, setStats] = useState({
    courses: 0,
    students: 0,
    assignments: 0,
    certificates: 0,
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [courses, assignments, certificates, enrollments] =
        await Promise.all([
          api.get("/courses/"),
          api.get("/assignments/"),
          api.get("/certificates/"),
          api.get("/enrollments/"),
        ]);

      setStats({
        courses: courses.data?.length || 0,
        assignments: assignments.data?.length || 0,
        certificates: certificates.data?.length || 0,
        students: enrollments.data?.length || 0,
      });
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
      title: "Students",
      value: stats.students,
      icon: Users,
      color: "bg-green-500",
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
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">
        Instructor Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white rounded-xl shadow p-6 flex justify-between items-center"
            >
              <div>
                <p className="text-gray-500">{card.title}</p>

                <h2 className="text-3xl font-bold mt-2">
                  {card.value}
                </h2>
              </div>

              <div
                className={`${card.color} p-4 rounded-xl text-white`}
              >
                <Icon size={30} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-semibold mb-4">
          Welcome Instructor
        </h2>

        <p className="text-gray-600">
          Manage courses, lessons, assignments, certificates, and enrolled students from one dashboard.
        </p>
      </div>
    </div>
  );
}

export default InstructorDashboard;