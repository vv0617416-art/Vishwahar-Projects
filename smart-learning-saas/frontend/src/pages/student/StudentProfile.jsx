import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../../services/api";

function StudentProfile() {
  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    role: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get("/auth/me");

      setProfile({
        full_name: res.data.full_name || "",
        email: res.data.email || "",
        role: res.data.role || "",
      });
    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Failed to load profile"
      );
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-md p-8">
      <h1 className="text-3xl font-bold mb-8">
        My Profile
      </h1>

      <div className="space-y-6">

        <div>
          <label className="block mb-2 font-medium">
            Full Name
          </label>

          <input
            type="text"
            value={profile.full_name}
            readOnly
            className="w-full border rounded-lg p-3 bg-gray-100"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Email
          </label>

          <input
            type="email"
            value={profile.email}
            readOnly
            className="w-full border rounded-lg p-3 bg-gray-100"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Role
          </label>

          <input
            type="text"
            value={profile.role}
            readOnly
            className="w-full border rounded-lg p-3 bg-gray-100"
          />
        </div>

      </div>
    </div>
  );
}

export default StudentProfile;