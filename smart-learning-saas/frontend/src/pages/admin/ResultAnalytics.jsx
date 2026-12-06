import { useEffect, useState } from "react";
import { getResults } from "../../services/resultService";

function ResultAnalytics() {
  const [stats, setStats] = useState({
    total: 0,
    passed: 0,
    failed: 0,
    average: 0,
    highest: 0,
    lowest: 0,
  });

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const res = await getResults();
      const results = res.data;

      if (results.length === 0) return;

      const total = results.length;

      const passed = results.filter(
        (r) => r.status?.toLowerCase() === "pass"
      ).length;

      const failed = results.filter(
        (r) => r.status?.toLowerCase() === "fail"
      ).length;

      const scores = results.map((r) => Number(r.total_score));

      const average =
        scores.reduce((a, b) => a + b, 0) / scores.length;

      const highest = Math.max(...scores);
      const lowest = Math.min(...scores);

      setStats({
        total,
        passed,
        failed,
        average: average.toFixed(2),
        highest,
        lowest,
      });
    } catch (err) {
      console.log(err);
      alert("Failed to load analytics");
    }
  };

  const Card = ({ title, value, color }) => (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-gray-500 text-sm">{title}</h2>
      <p className={`text-3xl font-bold mt-2 ${color}`}>
        {value}
      </p>
    </div>
  );

  return (
    <div className="p-6">

      <h1 className="text-3xl font-bold mb-6">
        Result Analytics
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        <Card
          title="Total Results"
          value={stats.total}
          color="text-blue-600"
        />

        <Card
          title="Passed Students"
          value={stats.passed}
          color="text-green-600"
        />

        <Card
          title="Failed Students"
          value={stats.failed}
          color="text-red-600"
        />

        <Card
          title="Average Score"
          value={stats.average}
          color="text-purple-600"
        />

        <Card
          title="Highest Score"
          value={stats.highest}
          color="text-indigo-600"
        />

        <Card
          title="Lowest Score"
          value={stats.lowest}
          color="text-orange-600"
        />

      </div>

    </div>
  );
}

export default ResultAnalytics;