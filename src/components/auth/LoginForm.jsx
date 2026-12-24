import { Formik } from "formik";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { getDashboardPathForRole, useAuth } from "../../context/AuthContext";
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
  const { login } = useAuth();

  const mutation = useMutation({
    mutationFn: (values) => userLogin(values),
    onSuccess: (data) => {
      const res = data.data;
      login(res);
      successToast(res.message || "Login successful");
      navigate(getDashboardPathForRole(res.user?.role), {
        replace: true,
      });
    },
    onError: (error) => {
      const response = error.response?.data;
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
      }) => {
        const resendEmail = () =>
          resendVerificationEmail(values.email)
            .then((data) =>
              successToast(
                data.message || "Verification email sent successfully.",
              ),
            )
            .catch((error) =>
              errorToast(
                error.response?.data?.message ||
                  "Failed to resend verification email.",
              ),
            );

        return (
          <form
            className="px-5 py-6 sm:px-[34px] sm:py-9 flex flex-col justify-center"
            onSubmit={handleSubmit}
            noValidate
          >
            <div
              className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--bg)] border border-[var(--bd)] mb-[22px]"
              role="tablist"
            >
              <Link
                to="/login"
                className="text-center py-2 px-3 rounded-[9px] text-sm font-semibold bg-[var(--cd)] dark:bg-[var(--bd)] text-[var(--tx)] shadow-[0_2px_8px_rgba(11,16,48,0.08)] transition-all"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-center py-2 px-3 rounded-[9px] text-sm font-semibold text-[var(--mu)] transition-all"
              >
                Register
              </Link>
            </div>

            <div>
              <h2 className="m-0 mb-1 text-[26px] font-bold leading-tight">
                Welcome back
              </h2>
              <p className="m-0 mb-5 text-sm text-[var(--mu)]">
                আপনার ড্যাশবোর্ড ও এনরোল করা কোর্সে প্রবেশ করুন
              </p>
            </div>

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
                <Mail size={16} />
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
                <Lock size={16} />
                <input
                  id="auth-pw"
                  name="password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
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
                  className="bg-transparent border-0 text-[var(--mu)] hover:text-[var(--tx)] p-1 grid place-items-center cursor-pointer rounded-md text-xs font-medium"
                  onClick={() => setShowPw((v) => !v)}
                >
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
              {touched.password && errors.password && (
                <span className="block mt-[5px] text-[12.5px] font-medium text-[var(--pr)]">
                  {errors.password}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 mb-5 text-sm">
              <label className="flex items-center gap-2 cursor-pointer text-muted">
                <input
                  type="checkbox"
                  checked={values.rememberMe}
                  onChange={(e) =>
                    setFieldValue("rememberMe", e.target.checked)
                  }
                  className="h-3 w-3 rounded border-gray-300 accent-[var(--ac)] text-indigo-600 focus:ring-indigo-500 text-sm"
                />
                <span>Remember me</span>
              </label>

              <Link
                to="/forgot-password"
                className="font-medium text-indigo-600 hover:text-indigo-700 dark:text-accent dark:hover:text-indigo-300 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            {serverErr && (
              <div
                className="flex items-center gap-2 px-3 py-2.5 mt-1 mb-3.5 rounded-[10px] bg-[rgba(229,50,45,0.1)] border border-[rgba(229,50,45,0.28)] text-[var(--pr)] text-[13.5px] font-medium"
                role="alert"
              >
                <span>{serverErr}</span>
                {isVerifying && (
                  <button
                    type="button"
                    onClick={resendEmail}
                    className="font-medium text-indigo-600 hover:text-indigo-700 dark:text-accent dark:hover:text-indigo-300 transition-colors ml-auto cursor-pointer bg-transparent border-0"
                  >
                    Resend Email
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full mt-1.5 py-3 px-[18px] border-0 rounded-[11px] bg-[linear-gradient(135deg,var(--pr),#c8231e)] text-white font-semibold text-[15px] cursor-pointer shadow-[0_8px_20px_rgba(229,50,45,0.25)] hover:enabled:-translate-y-[1px] hover:enabled:shadow-[0_10px_24px_rgba(229,50,45,0.32)] disabled:opacity-65 disabled:cursor-not-allowed transition-all"
            >
              {mutation.isPending ? "Signing in..." : "Sign In"}
            </button>

            <p className="mt-[18px] mb-0 text-center text-sm text-[var(--mu)]">
              New to ICT Academy?{" "}
              <Link
                className="text-[var(--ac)] font-semibold hover:underline"
                to="/register"
              >
                Create an account
              </Link>
            </p>
          </form>
        );
      }}
    </Formik>
  );
}
