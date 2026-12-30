import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Formik } from "formik";
import { useMutation } from "@tanstack/react-query";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { loginSchema, registerSchema } from "../utils/validation";
import { successToast, errorToast } from "../utils/alert";
import { AuthIllustration } from "./AuthIllustration";

export function AuthForm({ reg = false }) {
  const [serverErr, setServerErr] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [otpPending, setOtpPending] = useState(null);
  const [otpCode, setOtpCode] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setServerErr("");
    setOtpPending(null);
    setOtpCode("");
  }, [reg]);

  const routeByRole = (role) => {
    if (role === "admin") return "/admin";
    if (role === "teacher") return "/teacher";
    return "/dashboard";
  };

  const authMutation = useMutation({
    mutationFn: (payload) => api(reg ? "/register" : "/login", "POST", payload),
    onSuccess: (d, variables) => {
      if (reg) {
        if (d.requireEmailVerification === false) {
          successToast(d.message || "Account created! You can now log in.");
          navigate("/login");
        } else {
          successToast("Account created! Please verify your email.");
          navigate("/verify-email", { state: { email: d.email } });
        }
        return;
      }
      if (d.requiresOtp) {
        successToast(d.message || "A 6-digit login OTP has been sent to your email.");
        setOtpPending({
          email: d.email || variables.email,
          password: variables.password,
        });
        setOtpCode("");
        return;
      }
      successToast(`Welcome back, ${d.user?.name || "Student"}!`);
      login(d);
      navigate(routeByRole(d.user?.role), { replace: true });
    },
    onError: (err) => {
      setServerErr(err.message);
      errorToast(err.message);
    },
  });

  const otpMutation = useMutation({
    mutationFn: (payload) => api("/verify-login-otp", "POST", payload),
    onSuccess: (d) => {
      successToast(`Welcome back, ${d.user?.name || "Student"}!`);
      login(d);
      navigate(routeByRole(d.user?.role), { replace: true });
    },
    onError: (err) => {
      setServerErr(err.message);
      errorToast(err.message);
    },
  });

  return (
    <div className="min-h-[calc(100vh-60px)] flex items-start lg:items-center justify-center px-3.5 pt-[18px] pb-8 lg:px-[18px] lg:pt-8 lg:pb-12 bg-[radial-gradient(circle_at_15%_15%,rgba(29,63,214,0.08),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(229,50,45,0.07),transparent_45%),var(--bg)]">
      <div className="w-full max-w-[980px] grid grid-cols-1 lg:grid-cols-[1.08fr_1fr] bg-[var(--cd)] border border-[var(--bd)] rounded-[22px] overflow-hidden shadow-[0_22px_60px_rgba(11,16,48,0.12)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.45)]">
        <div className="bg-[radial-gradient(circle_at_75%_18%,#3a3fd8_0%,#151c48_54%,#0b1030_100%)] text-white px-5 py-[22px] lg:px-8 lg:py-[34px] flex flex-col justify-between gap-3.5">
          <div className="inline-flex items-center gap-2 self-start px-3 py-[5px] rounded-full text-xs font-bold tracking-[0.3px] bg-white/12 border border-white/22">
            <span className="w-2 h-2 rounded-full bg-[#34d399] shadow-[0_0_0_3px_rgba(52,211,153,0.25)]" />
            ICT Academy LMS
          </div>
          <h3 className="m-0 text-xl lg:text-[25px] leading-[1.28] font-bold">
            {reg
              ? "স্মার্ট আইসিটি লার্নিং জার্নি শুরু করুন"
              : "আপনার ডিজিটাল ক্লাসরুমে স্বাগতম"}
          </h3>
          <p className="m-0 text-sm text-white/80 leading-[1.55]">
            SSC, HSC ও Admission ICT এর লাইভ ক্লাস, রেকর্ডেড লেকচার, আনলিমিটেড MCQ এবং ২৪/৭ মেন্টর সাপোর্ট।
          </p>
          <AuthIllustration />
          <div className="flex flex-wrap gap-2">
            <span className="text-xs px-2.5 py-[5px] rounded-full bg-white/10 border border-white/16 text-white/92">
              🎥 লাইভ ও রেকর্ডেড ক্লাস
            </span>
            <span className="text-xs px-2.5 py-[5px] rounded-full bg-white/10 border border-white/16 text-white/92">
              📝 চ্যাপ্টারভিত্তিক MCQ
            </span>
            <span className="text-xs px-2.5 py-[5px] rounded-full bg-white/10 border border-white/16 text-white/92">
              🎓 সার্টিফিকেট ও লিডারবোর্ড
            </span>
          </div>
        </div>

        {otpPending && !reg ? (
          <form
            className="px-5 pt-6 pb-7 lg:px-[34px] lg:py-9 flex flex-col justify-center"
            onSubmit={(e) => {
              e.preventDefault();
              if (otpMutation.isPending) return;
              setServerErr("");
              otpMutation.mutate({
                email: otpPending.email,
                otp: otpCode.trim(),
              });
            }}
            noValidate
          >
            <h2 className="m-0 text-xl font-bold text-[var(--tx)]">
              Enter Login OTP
            </h2>
            <p className="mt-1.5 mb-5 text-sm text-[var(--mu)]">
              We sent a 6-digit verification code to{" "}
              <strong className="text-[var(--tx)]">{otpPending.email}</strong>.
            </p>

            <div className="mb-4">
              <label
                htmlFor="login-otp"
                className="block mb-1.5 text-[13.5px] font-semibold text-[var(--tx)]"
              >
                6-Digit OTP Code
              </label>
              <input
                id="login-otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={otpCode}
                onChange={(e) =>
                  setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                className="w-full rounded-[10px] border border-[var(--bd)] bg-[var(--bg)] px-3.5 py-2.5 text-center text-lg font-bold tracking-[6px] text-[var(--tx)] outline-none focus:border-[var(--ac)]"
              />
            </div>

            {serverErr && (
              <div
                className="flex items-center gap-2 px-3 py-2.5 mb-3.5 rounded-[10px] bg-[rgba(229,50,45,0.1)] border border-[rgba(229,50,45,0.28)] text-[var(--pr)] text-[13.5px] font-medium"
                role="alert"
              >
                <span>{serverErr}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={otpMutation.isPending || otpCode.length !== 6}
              className="w-full py-3 px-[18px] border-0 rounded-[11px] bg-[linear-gradient(135deg,var(--pr),#c8231e)] text-white font-semibold text-[15px] cursor-pointer disabled:opacity-60"
            >
              {otpMutation.isPending ? "Verifying..." : "Verify & Sign In"}
            </button>

            <div className="mt-4 flex items-center justify-between text-xs">
              <button
                type="button"
                disabled={authMutation.isPending}
                onClick={() => {
                  setServerErr("");
                  authMutation.mutate({
                    email: otpPending.email,
                    password: otpPending.password,
                  });
                }}
                className="font-semibold text-[var(--ac)] hover:underline bg-transparent border-0 cursor-pointer"
              >
                {authMutation.isPending ? "Resending..." : "Resend OTP"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpPending(null);
                  setOtpCode("");
                  setServerErr("");
                }}
                className="font-semibold text-[var(--mu)] hover:text-[var(--tx)] bg-transparent border-0 cursor-pointer"
              >
                Back to Login
              </button>
            </div>
          </form>
        ) : (
        <Formik
          enableReinitialize
          initialValues={
            reg
              ? { name: "", email: "", password: "" }
              : { email: "", password: "" }
          }
          validationSchema={reg ? registerSchema : loginSchema}
          onSubmit={(values) => {
            if (authMutation.isPending) return;
            setServerErr("");
            authMutation.mutate(values);
          }}
        >
          {({ errors, touched, handleSubmit, handleChange, handleBlur, values }) => (
            <form
              className="px-5 pt-6 pb-7 lg:px-[34px] lg:py-9 flex flex-col justify-center"
              onSubmit={handleSubmit}
              noValidate
            >
              <div
                className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--bg)] border border-[var(--bd)] mb-[22px]"
                role="tablist"
                aria-label="Authentication mode"
              >
                <Link
                  to="/login"
                  role="tab"
                  aria-selected={!reg}
                  className={`text-center py-2 px-3 rounded-[9px] text-sm font-semibold transition-all ${
                    !reg
                      ? "bg-[var(--cd)] text-[var(--tx)] shadow-[0_2px_8px_rgba(11,16,48,0.08)]"
                      : "text-[var(--mu)]"
                  }`}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  role="tab"
                  aria-selected={!!reg}
                  className={`text-center py-2 px-3 rounded-[9px] text-sm font-semibold transition-all ${
                    reg
                      ? "bg-[var(--cd)] text-[var(--tx)] shadow-[0_2px_8px_rgba(11,16,48,0.08)]"
                      : "text-[var(--mu)]"
                  }`}
                >
                  Register
                </Link>
              </div>

              <div>
                <h2 className="m-0 mb-1 text-[26px] font-bold leading-tight">
                  {reg ? "Create student account" : "Welcome back"}
                </h2>
                <p className="m-0 mb-5 text-sm text-[var(--mu)]">
                  {reg
                    ? "ফ্রি অ্যাকাউন্ট খুলে কোর্স ও ফ্রি ক্লাসে যুক্ত হন"
                    : "আপনার ড্যাশবোর্ড ও এনরোল করা কোর্সে প্রবেশ করুন"}
                </p>
              </div>

              {reg && (
                <div className="mb-3.5">
                  <label
                    htmlFor="auth-name"
                    className="block text-[13px] font-semibold text-[var(--tx)] mb-1.5"
                  >
                    Full name
                  </label>
                  <div
                    className={`flex items-center gap-2.5 px-3 rounded-[11px] border bg-[var(--bg)] text-[var(--mu)] transition-all focus-within:border-[var(--ac)] focus-within:shadow-[0_0_0_3px_rgba(29,63,214,0.14)] focus-within:text-[var(--ac)] ${
                      touched.name && errors.name
                        ? "border-[var(--pr)]"
                        : "border-[var(--bd)]"
                    }`}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <input
                      id="auth-name"
                      name="name"
                      autoComplete="name"
                      placeholder="আপনার পুরো নাম"
                      className="w-full border-0 bg-transparent text-[var(--tx)] font-inherit text-[15px] py-[11px] outline-none placeholder:text-[var(--mu)] placeholder:opacity-75"
                      value={values.name || ""}
                      onChange={(ev) => {
                        if (serverErr) setServerErr("");
                        handleChange(ev);
                      }}
                      onBlur={handleBlur}
                    />
                  </div>
                  {touched.name && errors.name && (
                    <span className="block mt-[5px] text-[12.5px] font-medium text-[var(--pr)]">
                      {errors.name}
                    </span>
                  )}
                </div>
              )}

              <div className="mb-3.5">
                <label
                  htmlFor="auth-email"
                  className="block text-[13px] font-semibold text-[var(--tx)] mb-1.5"
                >
                  Email address
                </label>
                <div
                  className={`flex items-center gap-2.5 px-3 rounded-[11px] border bg-[var(--bg)] text-[var(--mu)] transition-all focus-within:border-[var(--ac)] focus-within:shadow-[0_0_0_3px_rgba(29,63,214,0.14)] focus-within:text-[var(--ac)] ${
                    touched.email && errors.email
                      ? "border-[var(--pr)]"
                      : "border-[var(--bd)]"
                  }`}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className="w-full border-0 bg-transparent text-[var(--tx)] font-inherit text-[15px] py-[11px] outline-none placeholder:text-[var(--mu)] placeholder:opacity-75"
                    value={values.email}
                    onChange={(ev) => {
                      if (serverErr) setServerErr("");
                      handleChange(ev);
                    }}
                    onBlur={handleBlur}
                  />
                </div>
                {touched.email && errors.email && (
                  <span className="block mt-[5px] text-[12.5px] font-medium text-[var(--pr)]">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="mb-3.5">
                <label
                  htmlFor="auth-pw"
                  className="block text-[13px] font-semibold text-[var(--tx)] mb-1.5"
                >
                  Password
                </label>
                <div
                  className={`flex items-center gap-2.5 px-3 rounded-[11px] border bg-[var(--bg)] text-[var(--mu)] transition-all focus-within:border-[var(--ac)] focus-within:shadow-[0_0_0_3px_rgba(29,63,214,0.14)] focus-within:text-[var(--ac)] ${
                    touched.password && errors.password
                      ? "border-[var(--pr)]"
                      : "border-[var(--bd)]"
                  }`}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <input
                    id="auth-pw"
                    name="password"
                    type={showPw ? "text" : "password"}
                    autoComplete={reg ? "new-password" : "current-password"}
                    placeholder={reg ? "Create a strong password" : "Enter your password"}
                    className="w-full border-0 bg-transparent text-[var(--tx)] font-inherit text-[15px] py-[11px] outline-none placeholder:text-[var(--mu)] placeholder:opacity-75"
                    value={values.password}
                    onChange={(ev) => {
                      if (serverErr) setServerErr("");
                      handleChange(ev);
                    }}
                    onBlur={handleBlur}
                  />
                  <button
                    type="button"
                    className="bg-transparent border-0 text-[var(--mu)] hover:text-[var(--tx)] p-1 grid place-items-center cursor-pointer rounded-md"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? "Hide password" : "Show password"}
                    title={showPw ? "Hide password" : "Show password"}
                  >
                    {showPw ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
                {touched.password && errors.password && (
                  <span className="block mt-[5px] text-[12.5px] font-medium text-[var(--pr)]">
                    {errors.password}
                  </span>
                )}
              </div>

              {!reg && (
                <p className="mt-2 mb-0 text-center text-sm text-[var(--mu)]">
                  <Link
                    className="text-[var(--ac)] font-semibold hover:underline"
                    to="/forgot-password"
                  >
                    Forgot password?
                  </Link>
                </p>
              )}

              {serverErr && (
                <div
                  className="flex items-center gap-2 px-3 py-2.5 mt-1 mb-3.5 rounded-[10px] bg-[rgba(229,50,45,0.1)] border border-[rgba(229,50,45,0.28)] text-[var(--pr)] text-[13.5px] font-medium"
                  role="alert"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span>{serverErr}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full mt-1.5 py-3 px-[18px] border-0 rounded-[11px] bg-[linear-gradient(135deg,var(--pr),#c8231e)] text-white font-semibold text-[15px] cursor-pointer shadow-[0_8px_20px_rgba(229,50,45,0.25)] hover:enabled:-translate-y-[1px] hover:enabled:shadow-[0_10px_24px_rgba(229,50,45,0.32)] disabled:opacity-65 disabled:cursor-not-allowed transition-all"
                disabled={authMutation.isPending}
              >
                {authMutation.isPending
                  ? reg
                    ? "Creating account..."
                    : "Signing in..."
                  : reg
                    ? "Create Free Account"
                    : "Sign In to Dashboard"}
              </button>

              <p className="mt-[18px] mb-0 text-center text-sm text-[var(--mu)]">
                {reg ? "Already have an account? " : "New to ICT Academy? "}
                <Link
                  className="text-[var(--ac)] font-semibold hover:underline"
                  to={reg ? "/login" : "/register"}
                >
                  {reg ? "Sign in" : "Create an account"}
                </Link>
              </p>
            </form>
          )}
        </Formik>
        )}
      </div>
    </div>
  );
}
