import { useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await client.post("/register/", { username, password });
      navigate("/login");
    } catch {
      setError("Registration failed. Username may already be taken.");
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="bg-gray-900 p-8 rounded-2xl w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-bold text-white">Create Account</h1>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <input value={username} onChange={e => setUsername(e.target.value)}
          placeholder="Username"
          className="w-full bg-gray-800 text-white px-4 py-2 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" />
        <input type="password" value={password} onChange={e => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full bg-gray-800 text-white px-4 py-2 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" />
        <button onClick={handleSubmit}
          className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 rounded-lg transition">
          Register
        </button>
        <p className="text-gray-400 text-sm text-center">
          Already have an account?{" "}
          <span onClick={() => navigate("/login")} className="text-indigo-400 cursor-pointer hover:underline">Log in</span>
        </p>
      </div>
    </div>
  );
}
