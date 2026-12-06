import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../api/api";

function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const login = async (e) => {

        e.preventDefault();

        try {

            // Login
            const loginResponse = await api.post(
                "/auth/login",
                {
                    email,
                    password
                }
            );

            const token = loginResponse.data.access_token;

            localStorage.setItem(
                "token",
                token
            );

            // Get Logged-in User
            const profileResponse = await api.get(
                "/auth/me",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            localStorage.setItem(
                "role",
                profileResponse.data.role
            );

            localStorage.setItem(
                "user_name",
                profileResponse.data.name
            );

            alert("Login Successful");

            // Redirect based on role
            if (profileResponse.data.role === "admin") {

                navigate("/admin-dashboard");

            } else if (profileResponse.data.role === "tour_guide") {

                navigate("/guides/my-trips");

            } else {

                navigate("/packages");

            }

        } catch (error) {

            console.log(error);

            alert("Invalid Email or Password");

        }

    };

    return (

        <div className="flex justify-center items-center h-screen bg-white-100">

            <form
                onSubmit={login}
                className="bg-white p-8 rounded-lg shadow-lg w-96"
            >

                <h2 className="text-2xl font-bold mb-6 text-center">

                    Login

                </h2>

                <input
                    type="email"
                    placeholder="Email"
                    className="w-full border p-2 rounded mb-4"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Password"
                    className="w-full border p-2 rounded mb-4"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button
                    type="submit"
                    className="bg-blue-600 text-white w-full p-2 rounded hover:bg-blue-700"
                >
                    Login
                </button>

            </form>

        </div>

    );

}

export default Login;