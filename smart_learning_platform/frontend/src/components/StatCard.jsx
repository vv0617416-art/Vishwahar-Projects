const StatCard = ({ title, value, icon: Icon, color }) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-secondary">
            {title}
          </p>

          <h2 className="mt-3 text-3xl font-bold text-dark">
            {value ?? 0}
          </h2>
        </div>

        <div className={`rounded-xl p-4 ${color}`}>
          <Icon size={25} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;