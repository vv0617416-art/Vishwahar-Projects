import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

export default function Register() {

  const navigate =
    useNavigate();

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const register =
    async () => {

      try {

        await api.post(
          "/auth/register",
          {
            name,
            email,
            password,
            role: "client"
          }
        );

        alert(
          "Registration Success"
        );

        navigate("/");

      } catch (err) {

        console.log(err);

        alert(
          "Registration Failed"
        );

      }

    };

  return (

    <div className="min-h-screen bg-gray-100 flex justify-center items-center">

      <div className="bg-white p-10 rounded-xl shadow-xl w-[400px]">

        <h1 className="text-4xl font-bold text-center mb-2">
          Register
        </h1>

        <p className="text-center text-gray-500 mb-8">
          Create your account
        </p>

        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) =>
            setName(e.target.value)
          }
          className="w-full border p-3 rounded-lg mb-4"
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          className="w-full border p-3 rounded-lg mb-4"
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          className="w-full border p-3 rounded-lg mb-6"
        />

        <button
          onClick={register}
          className="w-full bg-green-600 text-white p-3 rounded-lg"
        >
          Register
        </button>

      </div>

    </div>

  );
}