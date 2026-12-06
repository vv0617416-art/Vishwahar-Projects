import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api, { errMsg } from "../api";

export default function Register() {
  const nav = useNavigate();

  const [f, setF] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    if (f.password.length < 6) {
      return toast.error("Password must be at least 6 characters");
    }

    setBusy(true);

    try {
      await api.post("/auth/register", {
        ...f,
        role: "CUSTOMER",
      });

      toast.success("Registered successfully. Please login.");
      nav("/login");
    } catch (err) {
      toast.error(errMsg(err, "Registration failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="card mx-auto mt-10 max-w-sm space-y-3"
    >
      <h1 className="text-xl font-bold">
        Create account
      </h1>

      <input
        className="input"
        placeholder="Name"
        required
        value={f.name}
        onChange={(e) =>
          setF({ ...f, name: e.target.value })
        }
      />

      <input
        className="input"
        type="email"
        placeholder="Email"
        required
        value={f.email}
        onChange={(e) =>
          setF({ ...f, email: e.target.value })
        }
      />

      <input
        className="input"
        type="password"
        placeholder="Password"
        required
        value={f.password}
        onChange={(e) =>
          setF({ ...f, password: e.target.value })
        }
      />

      {/* Role */}
      <div className="input bg-gray-50">
        Role: <strong>CUSTOMER</strong>
      </div>

      <button
        className="btn w-full"
        disabled={busy}
      >
        {busy ? "Creating..." : "Register"}
      </button>

      <p className="text-sm">
        Already registered?{" "}
        <Link
          className="text-orange-600"
          to="/login"
        >
          Login
        </Link>
      </p>
    </form>
  );
}