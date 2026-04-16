import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAppDispatch } from "../hooks";
import { registerUser } from "../store/authSlice";
import { motion } from "framer-motion";

const STEPS = [
  { icon: "✍️", title: "Create Account", desc: "Fill in your details below" },
  { icon: "✉️", title: "Verify Email", desc: "Check your inbox to confirm" },
  { icon: "🎉", title: "Start Exploring", desc: "Browse & book incredible events" },
];

const PERKS = [
  "Free to join — no hidden fees",
  "Access 10,000+ events instantly",
  "Real-time seat availability",
  "Instant digital tickets",
  "Cancel or modify bookings easily",
];

const EyeIcon = ({ show }: { show: boolean }) =>
  show ? (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  ) : (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );

const InputField = ({
  id, label, type = "text", value, onChange, onBlur, error, touched, suffix, placeholder,
}: {
  id: string; label: string; type?: string; value: string; placeholder?: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  onBlur: React.FocusEventHandler<HTMLInputElement>;
  error?: string; touched?: boolean; suffix?: React.ReactNode;
}) => (
  <div className="space-y-1">
    <label htmlFor={id} className="block text-sm font-medium text-slate-700">
      {label}
    </label>
    <div className="relative">
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder ?? `Enter your ${label.toLowerCase()}`}
        className={`w-full rounded-xl border px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all duration-200 bg-white/80 backdrop-blur-sm
          ${touched && error
            ? "border-rose-400 ring-2 ring-rose-100 focus:border-rose-400"
            : "border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          } ${suffix ? "pr-12" : ""}`}
      />
      {suffix && (
        <div className="absolute inset-y-0 right-3 flex items-center">{suffix}</div>
      )}
    </div>
    <div className="min-h-[18px]">
      {touched && error && (
        <p className="flex items-center gap-1 text-xs text-rose-500">
          <svg className="h-3 w-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  </div>
);

// Simple password strength indicator
const PasswordStrength = ({ password }: { password: string }) => {
  const checks = [
    password.length >= 6,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;
  const label = ["", "Weak", "Fair", "Good", "Strong"][score];
  const colors = ["", "bg-rose-400", "bg-amber-400", "bg-blue-400", "bg-emerald-400"];

  if (!password) return null;

  return (
    <div className="space-y-1.5">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              i <= score ? colors[score] : "bg-slate-200"
            }`}
          />
        ))}
      </div>
      <p className={`text-xs font-medium ${
        score === 1 ? "text-rose-500" : score === 2 ? "text-amber-500" : score === 3 ? "text-blue-500" : "text-emerald-500"
      }`}>
        {label} password
      </p>
    </div>
  );
};

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: { name: "", email: "", password: "" },
    validationSchema: Yup.object({
      name: Yup.string().min(3, "Name must be at least 3 characters").required("Name is required"),
      email: Yup.string().email("Enter a valid email address").required("Email is required"),
      password: Yup.string().min(6, "Minimum 6 characters").required("Password is required"),
    }),
    onSubmit: async (values, { resetForm }) => {
      try {
        setIsSubmitting(true);
        await dispatch(registerUser(values)).unwrap();
        toast.success("Account created! Please sign in. 🎉");
        resetForm();
        navigate("/login");
      } catch (error: any) {
        toast.error(error || "Registration failed. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* ── Left Panel ── */}
      <div className="relative hidden lg:flex lg:w-[45%] xl:w-[42%] flex-col justify-between overflow-hidden bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900 p-12">
        {/* Decorations */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(167,139,250,0.25),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.2),transparent_55%)]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="absolute top-0 right-0 h-72 w-72 rounded-full bg-purple-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-60 w-60 rounded-full bg-indigo-400/15 blur-3xl" />



        {/* Center */}
        <div className="relative z-10 space-y-8">
          <div>
            <h2 className="text-4xl font-extrabold text-white leading-tight">
              Join the<br />
              <span className="bg-gradient-to-r from-purple-300 to-indigo-300 bg-clip-text text-transparent">
                Community 🚀
              </span>
            </h2>
            <p className="mt-3 text-indigo-200 text-sm leading-relaxed max-w-xs">
              Thousands of event lovers, organizers, and creators are already on EventHub. Your turn!
            </p>
          </div>

          {/* How it works */}
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-widest text-indigo-400 font-semibold">How it works</p>
            {STEPS.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.15 }}
                className="flex items-center gap-3"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 border border-white/15 text-base">
                  {s.icon}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{s.title}</p>
                  <p className="text-xs text-indigo-300">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Perks */}
          <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-5 space-y-2.5">
            <p className="text-xs uppercase tracking-widest text-indigo-400 font-semibold mb-3">What you get</p>
            {PERKS.map((perk, i) => (
              <div key={i} className="flex items-center gap-2.5 text-sm text-indigo-100">
                <svg className="h-4 w-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                {perk}
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial snippet */}
        <div className="relative z-10 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-4">
          <p className="text-sm text-indigo-100 italic leading-relaxed">
            "EventHub made managing my concerts so seamless. Sold out every single time!"
          </p>
          <div className="mt-3 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-xs font-bold text-white">PP</div>
            <div>
              <p className="text-xs font-semibold text-white">Priya Patel</p>
              <p className="text-xs text-indigo-400">Music Artist</p>
            </div>
            <div className="ml-auto flex text-amber-400 text-xs">★★★★★</div>
          </div>
        </div>
      </div>

      {/* ── Right Panel (Form) ── */}
      <div className="flex flex-1 items-center justify-center px-6 py-12 sm:px-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-[420px]"
        >


          {/* Heading */}
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-slate-900">Create account</h1>
            <p className="mt-2 text-sm text-slate-500">
              Already have an account?{" "}
              <NavLink to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-2">
                Sign in →
              </NavLink>
            </p>
          </div>

          {/* Form */}
          <form onSubmit={formik.handleSubmit} className="space-y-4" noValidate>
            <InputField
              id="name"
              label="Full name"
              placeholder="e.g. Rahul Sharma"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.name}
              touched={formik.touched.name}
            />

            <InputField
              id="email"
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.errors.email}
              touched={formik.touched.email}
            />

            <div>
              <InputField
                id="password"
                label="Password"
                type={showPassword ? "text" : "password"}
                placeholder="Min. 6 characters"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.errors.password}
                touched={formik.touched.password}
                suffix={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-400 hover:text-indigo-600 transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    <EyeIcon show={showPassword} />
                  </button>
                }
              />
              {/* Password strength */}
              {formik.values.password && (
                <div className="-mt-2 mb-1">
                  <PasswordStrength password={formik.values.password} />
                </div>
              )}
            </div>

            {/* Submit */}
            <button
              id="register-submit"
              type="submit"
              disabled={isSubmitting}
              className="w-full overflow-hidden rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-300 hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:translate-y-0"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating account…
                </span>
              ) : (
                "Create my free account"
              )}
            </button>
          </form>



          {/* Terms */}
          <p className="mt-8 text-center text-xs text-slate-400">
            By creating an account, you agree to our{" "}
            <a href="#" className="underline hover:text-indigo-600">Terms</a>{" "}
            &amp;{" "}
            <a href="#" className="underline hover:text-indigo-600">Privacy Policy</a>.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
