import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

function AssignmentAnalytics() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get(
        `/instructor/assignments/${id}/analytics`
      );

      setAnalytics(res.data);
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to load analytics"
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <h2 className="text-2xl font-bold">
          Loading...
        </h2>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-10">
        Analytics not available.
      </div>
    );
  }

  const submissionData = [
    {
      name: "Submitted",
      value: analytics.submitted,
    },
    {
      name: "Pending",
      value: analytics.pending,
    },
  ];

  const COLORS = ["#22c55e", "#ef4444"];

  return (
    <div className="p-6">

      <div className="flex justify-between items-center mb-8">

        <div>
          <h1 className="text-3xl font-bold">
            Assignment Analytics
          </h1>

          <p className="text-gray-500 mt-1">
            {analytics.assignment_title}
          </p>
        </div>

        <button
          onClick={() =>
            navigate(`/instructor/assignments/${id}`)
          }
          className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
        >
          Back
        </button>

      </div>

      {/* Dashboard Cards */}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">

        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-gray-500">
            Total Students
          </p>
          <h2 className="text-3xl font-bold">
            {analytics.total_students}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-gray-500">
            Submitted
          </p>
          <h2 className="text-3xl font-bold text-green-600">
            {analytics.submitted}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-gray-500">
            Pending
          </p>
          <h2 className="text-3xl font-bold text-red-600">
            {analytics.pending}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-gray-500">
            Average Marks
          </p>
          <h2 className="text-3xl font-bold text-blue-600">
            {analytics.average_marks}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-gray-500">
            Highest Marks
          </p>
          <h2 className="text-3xl font-bold text-green-600">
            {analytics.highest_marks}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-gray-500">
            Lowest Marks
          </p>
          <h2 className="text-3xl font-bold text-red-600">
            {analytics.lowest_marks}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-gray-500">
            Submission Rate
          </p>
          <h2 className="text-3xl font-bold text-indigo-600">
            {analytics.submission_rate}%
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow p-5">
          <p className="text-gray-500">
            Pass Rate
          </p>
          <h2 className="text-3xl font-bold text-purple-600">
            {analytics.pass_rate}%
          </h2>
        </div>

      </div>

      {/* Charts */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Grade Distribution */}

        <div className="bg-white rounded-xl shadow p-6">

          <h2 className="text-xl font-bold mb-5">
            Grade Distribution
          </h2>

          <ResponsiveContainer
            width="100%"
            height={300}
          >
            <BarChart
              data={analytics.grade_distribution}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="grade" />

              <YAxis />

              <Tooltip />

              <Bar
                dataKey="count"
                fill="#2563eb"
              />
            </BarChart>
          </ResponsiveContainer>

        </div>

        {/* Submission Status */}

        <div className="bg-white rounded-xl shadow p-6">

          <h2 className="text-xl font-bold mb-5">
            Submission Status
          </h2>

          <ResponsiveContainer
            width="100%"
            height={300}
          >
            <PieChart>

              <Pie
                data={submissionData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label
              >
                {submissionData.map(
                  (entry, index) => (
                    <Cell
                      key={index}
                      fill={
                        COLORS[index % COLORS.length]
                      }
                    />
                  )
                )}
              </Pie>

              <Tooltip />

              <Legend />

            </PieChart>
          </ResponsiveContainer>

        </div>

      </div>

    </div>
  );
}

export default AssignmentAnalytics;