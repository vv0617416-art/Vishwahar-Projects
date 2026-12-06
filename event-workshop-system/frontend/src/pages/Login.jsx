import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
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
      const user = await login(
        formData.email,
        formData.password
      );

      if (user?.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/workshops");
      }
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          err?.message ||
          "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see your workshops and registrations."
      footer={
        <>
          New here?{" "}
          <button type="button" onClick={() => navigate("/register")} className="font-semibold text-blue-600 hover:text-blue-800">
            Create an account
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
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input id="email" type="email" name="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" required className="w-full h-11 px-3.5 border border-gray-300 rounded-md text-sm text-gray-900 placeholder-gray-400" />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
            <input id="password" type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Your password" required className="w-full h-11 px-3.5 border border-gray-300 rounded-md text-sm text-gray-900 placeholder-gray-400" />
          </div>
          <button type="submit" disabled={loading} className="w-full h-11 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:bg-blue-300 transition-colors">
            {loading ? "Logging in..." : "Log in"}
          </button>
      </form>
    </AuthLayout>
  );
};

export default Login;
