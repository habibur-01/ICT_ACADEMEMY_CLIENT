import { Formik } from "formik";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";

import { useAuth } from "../../context/AuthContext";
import { loginSchema } from "../../utils/validation";
import { successToast, errorToast } from "../../utils/alert";
import { useState } from "react";
import { Lock, Mail } from "lucide-react";
import { resendVerificationEmail, userLogin } from "../../server/auth/auth";

export default function LoginForm() {
  const navigate = useNavigate();
  const [serverErr, setServerErr] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const { login, user } = useAuth();
  console.log("🚀 ~ LoginForm ~ user:", user)

  const mutation = useMutation({
    mutationFn: (values) => userLogin(values),

    onSuccess: (data) => {
      const res = data.data;


      login(res);

      successToast(res.message || "Login successful");

      navigate(res.user.role === "admin" ? "/admin" : "/dashboard", {
        replace: true,
      });
    },

    onError: (error) => {
      const response = error.response?.data;

      console.log("Login error:", response);

      const message =
        response?.message || error.message || "Something went wrong";

      setServerErr(message);

      if (response?.isVerified === false) {
        setIsVerifying(true);
        errorToast(message);
        return;
      }

      setIsVerifying(false);
      errorToast(message);
    },
  });

  const resendMutation = useMutation({
    mutationFn: () => resendVerificationEmail(values.email),

    onSuccess: (data) => {
      successToast(data.message || "Verification email sent successfully.");
    },

    onError: (error) => {
      errorToast(
        error.response?.data?.message || "Failed to resend verification email.",
      );
    },
  });

  return (
    <Formik
      initialValues={{
        email: "",
        password: "",
        rememberMe: false,
      }}
      validationSchema={loginSchema}
      onSubmit={(values) => mutation.mutate(values)}
    >
      {({
        errors,
        touched,
        values,
        handleChange,
        handleBlur,
        setFieldValue,
        handleSubmit,
      }) => (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-tabs" role="tablist">
            <Link to="/login" className="on">
              Login
            </Link>

            <Link to="/register">Register</Link>
          </div>

          <div className="auth-head">
            <h2>Welcome back</h2>
            <p className="mu">
              আপনার ড্যাশবোর্ড ও এনরোল করা কোর্সে প্রবেশ করুন
            </p>
          </div>
          <div className="auth-field">
            <label htmlFor="auth-email">Email address</label>

            <div
              className={
                "auth-input" + (touched.email && errors.email ? " has-err" : "")
              }
            >
              <Mail className="auth-icon" size={16} />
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
              <Lock className="auth-icon" size={16} />
              <input
                id="auth-pw"
                name="password"
                type={showPw ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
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
              >
                {showPw ? "Hide" : "Show"}
              </button>
            </div>

            {touched.password && errors.password && (
              <span className="field-err">{errors.password}</span>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 mb-5 text-sm">
            <label className="flex items-center gap-2 cursor-pointer text-gray-600">
              <input
                type="checkbox"
                checked={values.rememberMe}
                onChange={(e) => setFieldValue("rememberMe", e.target.checked)}
                className="h-3 w-3 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 text-sm"
              />

              <span>Remember me</span>
            </label>

            <Link
              to="/forgot-password"
              className="font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          {serverErr && (
            <div className="auth-err flex items-center gap-2" role="alert">
              {serverErr}{" "}
              {isVerifying && (
                <button
                  type="button"
                  onClick={() => resendMutation.mutate()}
                  disabled={resendMutation.isPending}
                  className="font-medium text-indigo-600 hover:text-indigo-700 transition-colors disabled:opacity-50"
                >
                  {resendMutation.isPending ? "Sending..." : "Resend Email"}
                </button>
              )}
            </div>
          )}
          <button
            type="submit"
            disabled={mutation.isPending}
            className="auth-btn"
          >
            {mutation.isPending ? "Signing in..." : "Sign In"}
          </button>

          <p className="auth-foot">
            New to ICT Academy? <Link to="/register">Create an account</Link>
          </p>
        </form>
      )}
    </Formik>
  );
}
