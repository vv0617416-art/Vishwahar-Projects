import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function ProfileSetup() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ bio: "", hourly_rate: "" });
  const [skillName, setSkillName] = useState("");
  const [skills, setSkills] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [imageFile, setImageFile] = useState(null);

  const load = () => {
    api.get("/freelancer/profile").then((res) => setProfile(res.data)).catch(() => setProfile(false));
    api.get("/freelancer/skills").then((res) => setSkills(res.data)).catch(() => {});
  };
  useEffect(load, []);

  const createProfile = async (e) => {
    e.preventDefault();
    setError(""); setMessage("");
    try {
      await api.post("/freelancer/profile", { bio: form.bio, hourly_rate: parseInt(form.hourly_rate) });
      setMessage("Profile created!");
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create profile");
    }
  };

  const uploadImage = async () => {
    if (!imageFile) return;
    const fd = new FormData();
    fd.append("file", imageFile);
    try {
      await api.post("/freelancer/profile/image", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setMessage("Profile image uploaded!");
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Upload failed");
    }
  };

  const addSkill = async (e) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    try {
      const res = await api.post("/freelancer/skills", { name: skillName });
      await api.post(`/freelancer/skills/${res.data.skill_id}`);
      setSkillName("");
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to add skill");
    }
  };

  if (profile === null) return null;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-xl font-bold">My Freelancer Profile</h1>
      {error && <div className="text-sm bg-red-50 text-red-600 px-3 py-2 rounded-lg">{error}</div>}
      {message && <div className="text-sm bg-emerald-50 text-emerald-600 px-3 py-2 rounded-lg">{message}</div>}

      {!profile ? (
        <form onSubmit={createProfile} className="card space-y-4">
          <div>
            <label className="label">Bio</label>
            <textarea required rows={4} className="input" value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </div>
          <div>
            <label className="label">Hourly Rate (₹)</label>
            <input required type="number" className="input" value={form.hourly_rate}
              onChange={(e) => setForm({ ...form, hourly_rate: e.target.value })} />
          </div>
          <button className="btn-primary w-full">Create Profile</button>
        </form>
      ) : (
        <>
          <div className="card">
            {profile.profile_image_url && (
              <img src={profile.profile_image_url} alt="profile" className="w-20 h-20 rounded-full object-cover mb-3" />
            )}
            <p className="text-sm text-slate-600">{profile.bio}</p>
            <p className="text-sm text-slate-400 mt-1">₹{profile.hourly_rate}/hr</p>
            <div className="mt-4 flex items-center gap-2">
              <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="text-sm" />
              <button className="btn-secondary !py-1.5 text-xs" onClick={uploadImage}>Upload Photo</button>
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold mb-2">Skills</h2>
            <form onSubmit={addSkill} className="flex gap-2 mb-3">
              <input className="input" placeholder="e.g. React" value={skillName} onChange={(e) => setSkillName(e.target.value)} />
              <button className="btn-primary !py-1.5 text-xs">Add</button>
            </form>
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <span key={s.id} className="badge bg-brand-50 text-brand-700">{s.name}</span>
              ))}
              {skills.length === 0 && <p className="text-xs text-slate-400">No skills added yet.</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
