import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../services/api";

function EnrollmentChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetchEnrollmentChart();
  }, []);

  const fetchEnrollmentChart = async () => {
    try {
      const res = await api.get("/dashboard/admin");

      // Swagger response-ல் enrollment_chart இருந்தால் பயன்படுத்தும்
      setData(res.data.enrollment_chart || []);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load enrollment chart"
      );
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-2xl font-semibold mb-6">
        Student Enrollments
      </h2>

      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar
              dataKey="students"
              fill="#16a34a"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex items-center justify-center h-[300px] text-gray-500">
          No Enrollment Data Available
        </div>
      )}
    </div>
  );
}

export default EnrollmentChart;