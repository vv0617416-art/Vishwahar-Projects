import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const res = await api.post("/auth/login", form);

      localStorage.setItem(
        "token",
        res.data.access_token
      );

      localStorage.setItem(
        "role",
        res.data.role
      );

      localStorage.setItem(
        "user_id",
        res.data.user_id
      );

      localStorage.setItem(
        "hospital_id",
        res.data.hospital_id
      );

      localStorage.setItem(
        "full_name",
        res.data.full_name
      );

      localStorage.setItem(
        "email",
        res.data.email
      );

      toast.success("Login Successful");

      switch (res.data.role) {
        case "Super Admin":
          navigate("/dashboard");
          break;

        case "Hospital Admin":
          navigate("/dashboard");
          break;

        case "Doctor":
          navigate("/dashboard");
          break;

        case "Receptionist":
          navigate("/dashboard");
          break;

        case "Pharmacist":
          navigate("/dashboard");
          break;

        case "Lab Technician":
          navigate("/dashboard");
          break;

        case "Patient":
          navigate("/dashboard");
          break;

        default:
          navigate("/dashboard");
      }

    } catch (err) {
      toast.error(
        err.response?.data?.detail || "Login Failed"
      );
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      <form
        onSubmit={handleLogin}
        className="bg-white p-8 rounded-xl shadow-lg w-[400px]"
      >

        <h2 className="text-3xl font-bold text-center mb-2">
          Hospital Management
        </h2>

        <p className="text-center text-gray-500 mb-6">
          Sign in to continue
        </p>

        <div className="mb-4">
          <label className="block mb-2">
            Email
          </label>

          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
            placeholder="Enter email"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block mb-2">
            Password
          </label>

          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            className="w-full border rounded-lg p-3"
            placeholder="Enter password"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg p-3 transition"
        >
          {loading
            ? "Logging in..."
            : "Login"}
        </button>

      </form>

    </div>
  );
}

export default Login;