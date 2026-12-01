import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, Phone } from "lucide-react";
import { useAuth } from "../../store/authStore";
import { getErrorMessage, getFieldErrors } from "../../api/axios";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-[#F7F4EB]/40 pl-10 pr-3.5 py-3 text-sm text-[#1F2A8C] placeholder:text-slate-400 outline-none transition-all focus:border-[#48AD3E] focus:bg-white focus:ring-3 focus:ring-[#48AD3E]/15";

const Login = () => {
  const { user, loading, login } = useAuth();
  const location = useLocation();
  // Protected pages can send the user here with state.from, so we return them afterwards
  const redirectTo = location.state?.from || "/";

  const [form, setForm] = useState({ identifier: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  // Session check still running: render nothing to avoid flashing the form
  if (loading) return null;
  // Already logged in, or login just succeeded
  if (user) return <Navigate to={redirectTo} replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSubmitting(true);
    try {
      await login(form.identifier.trim(), form.password);
      // Once the user is set, the <Navigate> above redirects automatically
    } catch (err) {
      setError(getErrorMessage(err));
      setFieldErrors(getFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-[82vh] w-full flex items-center justify-center bg-[#F7F4EB]/65 px-4 py-14 overflow-hidden">
      {/* Subtle Decorative Brand Glows */}
      <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#48AD3E]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#1F2A8C]/10 blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md rounded-3xl border border-[#48AD3E]/20 bg-white p-7 sm:p-9 shadow-[0_14px_40px_rgba(31,42,140,0.07)]"
      >
        {/* Top Brand Logo & Header */}
        <div className="flex flex-col items-center text-center">
          <Link to="/" className="mb-4 inline-block hover:scale-105 transition-transform">
            <img
              src="https://res.cloudinary.com/kpuio2i4/image/upload/v1795672744/PNG_01_s1fvuu.png"
              alt="Nature's Dairy"
              className="h-14 md:h-26 w-auto object-contain"
            />
          </Link>

          <h1 className="text-2xl md:text-3xl outfit-bold text-[#1F2A8C] tracking-tight">
            Log in
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dm-medium">
            Use your phone number or email to log in
          </p>
        </div>

        <form onSubmit={onSubmit} className="mt-7 space-y-4" noValidate>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-red-700"
            >
              {error}
            </motion.div>
          )}

          {/* Phone or Email Field */}
          <div>
            <label
              htmlFor="identifier"
              className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]"
            >
              Phone or email
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#48AD3E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                placeholder="01XXXXXXXXX"
                value={form.identifier}
                onChange={onChange}
                className={inputClass}
                required
              />
            </div>
            {fieldErrors.identifier && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {fieldErrors.identifier}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#48AD3E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                value={form.password}
                onChange={onChange}
                className={`${inputClass} pr-16`}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-3.5 flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-[#1F2A8C] transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Show</span>
                  </>
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {fieldErrors.password}
              </p>
            )}
          </div>

          {/* Submit Button with Bottom-Center Circle Hover Fill */}
          <motion.button
            type="submit"
            disabled={submitting}
            whileHover={{ scale: submitting ? 1 : 1.02 }}
            whileTap={{ scale: submitting ? 1 : 0.98 }}
            className="group relative mt-2 w-full overflow-hidden rounded-full bg-[#48AD3E] py-3.5 text-sm font-bold text-white shadow-md shadow-[#48AD3E]/25 transition-all disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {/* নিচের মাঝখান থেকে নেভি ব্লু গোল হয়ে ছড়িয়ে যাওয়ার ইফেক্ট */}
            <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-[#1F2A8C] scale-0 group-hover:scale-125 transition-transform duration-500 ease-out pointer-events-none" />
            <span className="relative z-10">
              {submitting ? "Logging in..." : "Log in"}
            </span>
          </motion.button>
        </form>

        {/* Bottom Register Link */}
        <p className="mt-7 text-center text-xs sm:text-sm text-slate-500 dm-medium">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="font-bold text-[#1F2A8C] hover:text-[#48AD3E] transition-colors underline decoration-[#48AD3E]/50 underline-offset-4"
          >
            Register
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;