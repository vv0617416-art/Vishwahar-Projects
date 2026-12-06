function Dashboard() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Travel Agent Dashboard
        </h1>

        <p className="text-gray-600 mt-2">
          Welcome to the Travel Agent Dashboard.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-3">
          Travel Agent
        </h2>

        <p className="text-gray-600">
          Manage customers, tours, bookings and booking services.
        </p>
      </div>
    </div>
  );
}

export default Dashboard;