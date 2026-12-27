import React, { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  ArrowLeft,
  AlertCircle,
  Building2
} from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../hooks/useAuth";
import { authService } from "../../services/api";

const Signup = () => {
  const [searchParams] = useSearchParams();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    organization: searchParams.get("org") || "",
  });

  useEffect(() => {
    const orgParam = searchParams.get("org");
    if (orgParam) setFormData((prev) => ({ ...prev, organization: orgParam.toUpperCase() }));
  }, [searchParams]);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const validate = () => {
    if (!formData.username.trim()) { setError("Username is required."); return false; }
    if (formData.username.trim().length < 3) { setError("Username must be at least 3 characters."); return false; }
    if (!formData.email.includes("@") || !formData.email.includes(".")) { setError("Please enter a valid email address."); return false; }
    if (formData.password.length < 6) { setError("Password must be at least 6 characters."); return false; }
    if (formData.password !== formData.confirmPassword) { setError("Passwords do not match."); return false; }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const response = await authService.signup({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        organization: formData.organization.trim() || undefined,
      });
      const { token, user: userData } = response.data;
      login(userData, token);
      toast.success("Account created! Now let's register your face.");
      navigate("/face-register");
    } catch (err) {
      let msg = "Signup failed. Please try again.";
      if (err.response?.data?.errors?.length > 0) msg = err.response.data.errors.map((e) => e.msg).join(", ");
      else if (err.response?.data?.message) msg = err.response.data.message;
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full rounded-xl border border-white/15 bg-white/10 py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white/15 focus:ring-4 focus:ring-blue-500/20";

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
        <div className="w-full max-w-[440px] rounded-3xl border border-white/15 bg-white/10 p-7 shadow-[0_20px_60px_rgba(2,8,23,0.45)] backdrop-blur-2xl sm:p-8">
          <div onClick={() => navigate("/")} className="mb-6 flex cursor-pointer items-center gap-2.5">
            <img src="/images/logo.png" alt="BioMonitor" className="h-9 w-9 rounded-xl object-cover" />
            <span className="text-lg font-extrabold tracking-tight text-white">BioMonitor</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white">Create account</h1>
          <p className="mt-1 text-sm text-slate-300">Your details first. Face registration comes next.</p>

          {/* Error */}
          {error && (
            <div className="mb-5 mt-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-600">
              <AlertCircle size={15} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Username</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <User size={15} />
                </div>
                <input type="text" name="username" value={formData.username} onChange={handleInputChange}
                  placeholder="Choose a username" className={inputClass} required />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Email</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Mail size={15} />
                </div>
                <input type="email" name="email" value={formData.email} onChange={handleInputChange}
                  placeholder="name@email.com" className={inputClass} required />
              </div>
            </div>

            {/* Password row */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Password</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock size={15} />
                </div>
                <input type={showPassword ? "text" : "password"} name="password" value={formData.password}
                  onChange={handleInputChange} placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-white/15 bg-white/10 py-3 pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white/15 focus:ring-4 focus:ring-blue-500/20"
                  required />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600">
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Confirm password</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock size={15} />
                </div>
                <input type={showConfirmPassword ? "text" : "password"} name="confirmPassword"
                  value={formData.confirmPassword} onChange={handleInputChange} placeholder="Type it again"
                  className="w-full rounded-xl border border-white/15 bg-white/10 py-3 pl-10 pr-10 text-sm text-white outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white/15 focus:ring-4 focus:ring-blue-500/20"
                  required />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600">
                  {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Organization code</label>
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-medium text-slate-300">Optional</span>
              </div>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Building2 size={15} />
                </div>
                <input type="text" name="organization" value={formData.organization} onChange={handleInputChange}
                  placeholder="e.g. COMSATS (leave blank for personal)"
                  className={`${inputClass} uppercase`} />
              </div>
              <p className="text-[11px] text-slate-400">From your university, or leave this empty.</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Continue to Face Registration</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Sign in link */}
          <p className="mt-6 text-center text-sm text-slate-300">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-blue-300 hover:text-blue-200">
              Sign in
            </Link>
          </p>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck size={12} />
            <span>Photos are not stored, only face numbers</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
