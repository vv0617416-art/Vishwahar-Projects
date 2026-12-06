import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "participant",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await register(
        formData.name,
        formData.email,
        formData.password,
        formData.role
      );

      navigate("/login");
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes a minute. You can book a workshop right after."
      footer={
        <>
          Already registered?{" "}
          <button type="button" onClick={() => navigate("/login")} className="font-semibold text-blue-600 hover:text-blue-800">
            Log in
          </button>
        </>
      }
    >
          {error && (
            <div role="alert" className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
      <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">Full name</label>
            <input id="name" type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your name" required className="w-full h-11 px-3.5 border border-gray-300 rounded-md text-sm text-gray-900 placeholder-gray-400" />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input id="email" type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" required className="w-full h-11 px-3.5 border border-gray-300 rounded-md text-sm text-gray-900 placeholder-gray-400" />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
            <input id="password" type="password" name="password" value={formData.password} onChange={handleChange} placeholder="At least 6 characters" required minLength={6} className="w-full h-11 px-3.5 border border-gray-300 rounded-md text-sm text-gray-900 placeholder-gray-400" />
          </div>
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1.5">Account type</label>
            <select id="role" name="role" value={formData.role} onChange={handleChange} required className="w-full h-11 px-3.5 border border-gray-300 rounded-md text-sm text-gray-900 placeholder-gray-400">
              <option value="participant">Participant</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button type="submit" disabled={loading} className="w-full h-11 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:bg-blue-300 transition-colors">
            {loading ? "Creating account..." : "Create account"}
          </button>
      </form>
    </AuthLayout>
  );
};

export default Register;
