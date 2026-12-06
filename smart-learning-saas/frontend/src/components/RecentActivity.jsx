import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  BookOpen,
  Users,
  CreditCard,
  Award,
  ClipboardList,
} from "lucide-react";
import api from "../services/api";

const icons = {
  student: Users,
  course: BookOpen,
  assignment: ClipboardList,
  payment: CreditCard,
  certificate: Award,
};

const colors = {
  student: "text-blue-600",
  course: "text-purple-600",
  assignment: "text-orange-600",
  payment: "text-green-600",
  certificate: "text-yellow-600",
};

function RecentActivity() {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const res = await api.get("/dashboard/admin");

      // Swagger response-ல் recent_activities இருந்தால் மட்டும் பயன்படுத்தும்
      setActivities(res.data.recent_activities || []);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load recent activities"
      );
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-2xl font-semibold mb-6">
        Recent Activities
      </h2>

      <div className="space-y-5">
        {activities.length > 0 ? (
          activities.map((activity, index) => {
            const Icon = icons[activity.type] || ClipboardList;

            return (
              <div
                key={activity.id || index}
                className="flex items-start gap-4 border-b pb-4 last:border-none"
              >
                <div className="bg-gray-100 p-3 rounded-xl">
                  <Icon
                    className={
                      colors[activity.type] || "text-gray-600"
                    }
                    size={22}
                  />
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold">
                    {activity.title}
                  </h3>

                  <p className="text-gray-500 text-sm">
                    {activity.description}
                  </p>
                </div>

                <span className="text-xs text-gray-400">
                  {activity.time}
                </span>
              </div>
            );
          })
        ) : (
          <p className="text-center text-gray-500 py-6">
            No Recent Activities Available
          </p>
        )}
      </div>
    </div>
  );
}

export default RecentActivity;