import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

function DashboardCharts({ data }) {

  const revenueData = [
    {
      name: "Revenue",
      value: data.total_revenue || 0
    }
  ];

  const appointmentData = [
    {
      name: "Appointments",
      value: data.total_appointments || 0
    },
    {
      name: "Doctors",
      value: data.total_doctors || 0
    },
    {
      name: "Patients",
      value: data.total_patients || 0
    }
  ];

  const COLORS = [
    "#3B82F6", // Blue
    "#10B981", // Green
    "#F59E0B"  // Orange
  ];

  return (
    <div
      style={{
        display: "flex",
        gap: "50px",
        marginTop: "40px",
        flexWrap: "wrap"
      }}
    >
      <div>
        <h3>Revenue Chart</h3>

        <BarChart
          width={450}
          height={300}
          data={revenueData}
        >
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis dataKey="name" />

          <YAxis />

          <Tooltip />

          <Bar
            dataKey="value"
            fill="#22C55E"
            radius={[8, 8, 0, 0]}
          />
        </BarChart>
      </div>

      <div>
        <h3>Statistics</h3>

        <PieChart width={450} height={300}>
          <Pie
            data={appointmentData}
            dataKey="value"
            nameKey="name"
            outerRadius={100}
            label
          >
            {appointmentData.map(
              (entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    COLORS[
                      index % COLORS.length
                    ]
                  }
                />
              )
            )}
          </Pie>

          <Tooltip />

          <Legend />
        </PieChart>
      </div>
    </div>
  );
}

export default DashboardCharts;