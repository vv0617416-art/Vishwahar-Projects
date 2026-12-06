import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

export default function Login() {

  const navigate = useNavigate();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const login = async () => {

    try {

      const res = await api.post(
        "/auth/login",
        {
          email,
          password
        }
      );

      localStorage.setItem(
        "token",
        res.data.access_token
      );

      const payload = JSON.parse(
        atob(
          res.data.access_token.split(".")[1]
        )
      );

      if (payload.role === "client") {
        navigate("/client");
      }

      if (payload.role === "lawyer") {
        navigate("/lawyer");
      }

      if (payload.role === "admin") {
        navigate("/admin");
      }

    } catch (err) {

      console.log(err);

      alert(
        "Login Failed"
      );

    }

  };

  return (

    <div className="min-h-screen bg-gray-100 flex justify-center items-center">

      <div className="bg-white p-10 rounded-xl shadow-xl w-[400px]">

        <h1 className="text-4xl font-bold text-center mb-2">
          Legal SaaS
        </h1>

        <p className="text-center text-gray-500 mb-8">
          Sign in to continue
        </p>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) =>
            setEmail(
              e.target.value
            )
          }
          className="w-full border p-3 rounded-lg mb-4"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(
              e.target.value
            )
          }
          className="w-full border p-3 rounded-lg mb-6"
        />

        <button
          onClick={login}
          className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700"
        >
          Login
        </button>

        <div className="mt-6 text-center">

          <p className="text-gray-600">
            Don't have an account?
          </p>

          <button
            onClick={() =>
              navigate("/register")
            }
            className="mt-3 w-full border border-blue-600 text-blue-600 p-3 rounded-lg hover:bg-blue-50"
          >
            Create Account
          </button>

        </div>

      </div>

    </div>

  );

}