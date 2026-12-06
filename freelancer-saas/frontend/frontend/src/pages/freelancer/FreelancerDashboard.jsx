import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import StatCard from "../../components/StatCard";
import Loader from "../../components/Loader";
import { getMyProposals } from "../../utils/workspace";

export default function FreelancerDashboard() {
  const [data, setData] = useState(null);
  const [noProfile, setNoProfile] = useState(false);
  const myProposals = getMyProposals();

  useEffect(() => {
    api.get("/freelancer/dashboard")
      .then((res) => setData(res.data))
      .catch((err) => {
        if (err.response?.status === 404) setNoProfile(true);
      });
  }, []);

  if (noProfile) {
    return (
      <div className="card text-center py-10">
        <p className="text-slate-600 mb-4">You haven't created your freelancer profile yet.</p>
        <Link to="/freelancer/profile" className="btn-primary">Create Profile</Link>
      </div>
    );
  }

  if (!data) return <Loader />;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Freelancer Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Hourly Rate" value={`₹${data.hourly_rate}`} />
        <StatCard label="Skills" value={data.skills_count} />
        <StatCard label="Portfolio Items" value={data.portfolio_count} accent="emerald" />
        <StatCard label="Proposals Sent (this browser)" value={myProposals.length} accent="amber" />
      </div>

      <div className="card">
        <p className="text-sm text-slate-600 mb-2">{data.bio}</p>
        <div className="flex gap-2">
          <Link to="/freelancer/browse" className="btn-primary">Browse Projects</Link>
          <Link to="/freelancer/profile" className="btn-secondary">Edit Profile</Link>
          <Link to="/freelancer/portfolio" className="btn-secondary">Manage Portfolio</Link>
        </div>
      </div>

      {myProposals.length > 0 && (
        <div className="card">
          <h2 className="font-semibold mb-2">Recently Submitted Proposals</h2>
          <p className="text-xs text-slate-400 mb-2">
            Tracked locally in this browser — check your email for accept/reject updates from the client.
          </p>
          <ul className="text-sm space-y-1">
            {myProposals.map((p, i) => (
              <li key={i}>Project #{p.project_id} — ₹{p.bid_amount} bid, {p.estimated_days} days</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
