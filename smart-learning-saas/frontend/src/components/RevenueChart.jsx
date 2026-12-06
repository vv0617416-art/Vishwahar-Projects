import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import api from "../services/api";

function RevenueChart() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetchRevenue();
  }, []);

  const fetchRevenue = async () => {
    try {
      // Swagger-ல் உள்ள endpoint
      const res = await api.get("/dashboard/admin");

      // Backend response-ல் revenue_chart இருந்தால் பயன்படுத்தும்
      setData(res.data.revenue_chart || []);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load revenue chart"
      );
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-2xl font-semibold mb-6">
        Revenue Overview
      </h2>

      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#2563eb"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex items-center justify-center h-[300px] text-gray-500">
          No Revenue Data Available
        </div>
      )}
    </div>
  );
}

export default RevenueChart;