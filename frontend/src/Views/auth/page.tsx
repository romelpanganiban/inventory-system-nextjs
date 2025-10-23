"use client";

import axios from "axios";
import { useState } from "react";

type LoginProps = {
  onLoginSuccess: (user: { userID: number; role: string }) => void;
};

 const API_BASE = "http://localhost:8088/api";

export default function Login({ onLoginSuccess }: LoginProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await axios.post(`${API_BASE}/Login`, {
        Password: password,
      });

      const rawUser = res.data.user;

      // ✅ Transform the backend response to match expected type
      onLoginSuccess({
        userID: rawUser.UserID,
        role: rawUser.Role?.toLowerCase() || "",
      });

      
      localStorage.setItem("user", JSON.stringify({
        userID: rawUser.UserID,
        role: rawUser.Role?.toLowerCase() || "",
      }));

    } catch (err) {
      // setError(err.response?.data?.message || "Login failed");
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleLogin} className="flex flex-col gap-4 w-80 mx-auto mt-32">
      <input
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        className="input input-bordered"
        placeholder="Enter password"
        disabled={loading}
      />
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? "Logging in..." : "Login"}
      </button>
      {error && <div className="text-red-500">{error}</div>}
    </form>
  );
}
