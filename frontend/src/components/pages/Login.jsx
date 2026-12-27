import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  ArrowLeft,
  ShieldCheck
} from "lucide-react";
import { toast } from "react-toastify";
import { authService } from "../../services/api";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password.trim()) {
      setError("Please enter your username and password.");
      return;
    }
    setLoading(true);
    try {
      const response = await authService.login(username, password);
      const { token, user: userData } = response.data;
      login(userData, token);
      toast.success("Welcome back!");
      if (userData.role === "admin") navigate("/admin");
      else navigate("/dashboard");
    } catch (err) {
      const msg = err.response?.data?.message || "Invalid username or password.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#071433] font-sans">
      <div className="pointer-events-none absolute -left-24 top-[-10%] h-72 w-72 rounded-full bg-blue-600/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-[-10%] h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl" />

      <button
        onClick={() => navigate("/")}
        className="absolute left-5 top-5 z-10 flex items-center gap-1.5 text-sm text-slate-300 transition-colors hover:text-white"
      >
        <ArrowLeft size={15} />
        Home
      </button>

      <div className="relative flex min-h-screen items-center justify-center px-4 py-8">
        <div className="w-full max-w-[420px] rounded-3xl border border-white/15 bg-white/10 p-7 shadow-[0_20px_60px_rgba(2,8,23,0.45)] backdrop-blur-2xl sm:p-8">
          <div
            onClick={() => navigate("/")}
            className="mb-6 flex cursor-pointer items-center gap-2.5"
          >
            <img src="/images/logo.png" alt="BioMonitor" className="h-9 w-9 rounded-xl object-cover" />
            <span className="text-lg font-extrabold tracking-tight text-white">BioMonitor</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white">Sign in</h1>
          <p className="mt-1 text-sm text-slate-300">Welcome back. Use your account to continue.</p>

          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-600">
              <AlertCircle size={15} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Username</label>
              <div className="relative">
                <User size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Your username"
                  className="w-full rounded-xl border border-white/15 bg-white/10 py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white/15 focus:ring-4 focus:ring-blue-500/20"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Password</label>
              <div className="relative">
                <Lock size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="w-full rounded-xl border border-white/15 bg-white/10 py-3 pl-10 pr-11 text-sm text-white outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white/15 focus:ring-4 focus:ring-blue-500/20"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-300">
            No account yet?{" "}
            <Link to="/signup" className="font-semibold text-blue-300 hover:text-blue-200">
              Create one
            </Link>
          </p>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck size={12} />
            <span>Face check stays on this device session</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
