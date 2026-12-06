import "./DashboardCard.css";

function DashboardCard({ title, value }) {
  return (
    <div className="dashboard-card">
      <p className="card-title">{title}</p>

      <h2 className="card-value">
        {value ?? 0}
      </h2>
    </div>
  );
}

export default DashboardCard;