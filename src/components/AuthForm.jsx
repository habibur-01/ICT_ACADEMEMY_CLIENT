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

  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setServerErr("");
  }, [reg]);

  const authMutation = useMutation({
    mutationFn: (payload) => api(reg ? "/register" : "/login", "POST", payload),
    onSuccess: (d) => {
      if (reg) {
        successToast("Account created! Please verify your email.");
        navigate("/verify-email", { state: { email: d.email } });
        return;
      }
      successToast(`Welcome back, ${d.user?.name || "Student"}!`);
      login(d);
      navigate(d.user.role === "admin" ? "/admin" : "/dashboard", {
        replace: true,
      });
    },
    onError: (err) => {
      setServerErr(err.message);
      errorToast(err.message);
    },
  });

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-visual">
          <div className="auth-badge">
            <span className="auth-dot" />
            ICT Academy LMS
          </div>
          <h3>
            {reg
              ? "স্মার্ট আইসিটি লার্নিং জার্নি শুরু করুন"
              : "আপনার ডিজিটাল ক্লাসরুমে স্বাগতম"}
          </h3>
          <p className="auth-sub">
            SSC, HSC ও Admission ICT এর লাইভ ক্লাস, রেকর্ডেড লেকচার, আনলিমিটেড MCQ এবং ২৪/৭ মেন্টর সাপোর্ট।
          </p>
          <AuthIllustration />
          <div className="auth-points">
            <span>🎥 লাইভ ও রেকর্ডেড ক্লাস</span>
            <span>📝 চ্যাপ্টারভিত্তিক MCQ</span>
            <span>🎓 সার্টিফিকেট ও লিডারবোর্ড</span>
          </div>
        </div>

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
            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
                <Link
                  to="/login"
                  role="tab"
                  aria-selected={!reg}
                  className={!reg ? "on" : ""}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  role="tab"
                  aria-selected={!!reg}
                  className={reg ? "on" : ""}
                >
                  Register
                </Link>
              </div>

              <div className="auth-head">
                <h2>{reg ? "Create student account" : "Welcome back"}</h2>
                <p className="mu">
                  {reg
                    ? "ফ্রি অ্যাকাউন্ট খুলে কোর্স ও ফ্রি ক্লাসে যুক্ত হন"
                    : "আপনার ড্যাশবোর্ড ও এনরোল করা কোর্সে প্রবেশ করুন"}
                </p>
              </div>

              {reg && (
                <div className="auth-field">
                  <label htmlFor="auth-name">Full name</label>
                  <div
                    className={
                      "auth-input" +
                      (touched.name && errors.name ? " has-err" : "")
                    }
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
                      value={values.name || ""}
                      onChange={(ev) => {
                        if (serverErr) setServerErr("");
                        handleChange(ev);
                      }}
                      onBlur={handleBlur}
                    />
                  </div>
                  {touched.name && errors.name && (
                    <span className="field-err">{errors.name}</span>
                  )}
                </div>
              )}

              <div className="auth-field">
                <label htmlFor="auth-email">Email address</label>
                <div
                  className={
                    "auth-input" +
                    (touched.email && errors.email ? " has-err" : "")
                  }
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
                    value={values.email}
                    onChange={(ev) => {
                      if (serverErr) setServerErr("");
                      handleChange(ev);
                    }}
                    onBlur={handleBlur}
                  />
                </div>
                {touched.email && errors.email && (
                  <span className="field-err">{errors.email}</span>
                )}
              </div>

              <div className="auth-field">
                <label htmlFor="auth-pw">Password</label>
                <div
                  className={
                    "auth-input" +
                    (touched.password && errors.password ? " has-err" : "")
                  }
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
                    value={values.password}
                    onChange={(ev) => {
                      if (serverErr) setServerErr("");
                      handleChange(ev);
                    }}
                    onBlur={handleBlur}
                  />
                  <button
                    type="button"
                    className="auth-eye"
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
                  <span className="field-err">{errors.password}</span>
                )}
              </div>

              {!reg && (
                <p className="auth-foot"><Link to="/forgot-password">Forgot password?</Link> · <Link to="/verify-email">Verify email</Link></p>
              )}

              {serverErr && (
                <div className="auth-err" role="alert">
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
                className="auth-btn"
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

              <p className="auth-foot">
                {reg ? "Already have an account? " : "New to ICT Academy? "}
                <Link to={reg ? "/login" : "/register"}>
                  {reg ? "Sign in" : "Create an account"}
                </Link>
              </p>
            </form>
          )}
        </Formik>
      </div>
    </div>
  );
}
