import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../api/api";

function Register() {

    const navigate = useNavigate();

    const [name, setName] = useState("");

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [role, setRole] = useState("customer");

    const register = async (e) => {

        e.preventDefault();

        try {

            await api.post(
                "/auth/register",
                {
                    name,
                    email,
                    password,
                    role
                }
            );

            alert("Registration Successful");

            navigate("/login");

        } catch (error) {

            console.log(error);

            if (error.response) {

                alert(error.response.data.detail);

            } else {

                alert("Server Connection Error");

            }

        }

    };

    return (

        <div className="flex justify-center items-center h-screen bg-gray-100">

            <form
                onSubmit={register}
                className="bg-white p-8 rounded-lg shadow-lg w-96"
            >

                <h2 className="text-2xl font-bold mb-6 text-center">

                    Register

                </h2>

                <input
                    type="text"
                    placeholder="Name"
                    className="w-full border p-2 rounded mb-4"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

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

                <select
                    className="w-full border p-2 rounded mb-4"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                >
                    <option value="customer">Customer</option>
                    <option value="tour_guide">Tour Guide</option>
                </select>

                <button
                    className="bg-green-600 text-white w-full p-2 rounded"
                >
                    Register
                </button>

            </form>

        </div>

    );

}

export default Register;