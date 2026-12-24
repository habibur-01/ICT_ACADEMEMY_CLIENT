import { Formik } from "formik";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { userSignup } from "../../server/auth/auth";
import { Lock, Mail, User } from "lucide-react";
import { useState } from "react";
import { registerSchema } from "../../utils/validation";
import { errorToast, successToast } from "../../utils/alert";

export default function RegistrationForm() {
  const navigate = useNavigate();
  const [serverErr, setServerErr] = useState("");
  const [showPw, setShowPw] = useState(false);

  const authMutation = useMutation({
    mutationFn: (payload) => userSignup(payload),
    onSuccess: (data) => {
      successToast(
        data.message || "Account created! Please verify your email.",
      );
      navigate("/login");
    },
    onError: (err) => {
      const msg =
        err.response?.data?.message || err.message || "Something went wrong";
      setServerErr(msg);
      errorToast(msg);
    },
  });

  return (
    <Formik
      initialValues={{
        name: "",
        email: "",
        password: "",
      }}
      validationSchema={registerSchema}
      onSubmit={(values) => {
        if (authMutation.isPending) return;
        setServerErr("");
        authMutation.mutate(values);
      }}
    >
      {({
        errors,
        touched,
        handleSubmit,
        handleChange,
        handleBlur,
        values,
      }) => (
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
              className="text-center py-2 px-3 rounded-[9px] text-sm font-semibold text-[var(--mu)] transition-all"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="text-center py-2 px-3 rounded-[9px] text-sm font-semibold bg-[var(--cd)] dark:bg-[var(--bd)] text-[var(--tx)] shadow-[0_2px_8px_rgba(11,16,48,0.08)] transition-all"
            >
              Register
            </Link>
          </div>

          <div>
            <h2 className="m-0 mb-1 text-[26px] font-bold leading-tight">
              Create student account
            </h2>
            <p className="m-0 mb-5 text-sm text-[var(--mu)]">
              ফ্রি অ্যাকাউন্ট খুলে কোর্স ও ফ্রি ক্লাসে যুক্ত হন
            </p>
          </div>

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
              <User size={16} />
              <input
                id="auth-name"
                name="name"
                autoComplete="name"
                placeholder="আপনার পুরো নাম"
                className="w-full border-0 bg-transparent text-[var(--tx)] font-inherit text-[15px] py-[11px] outline-none placeholder:text-[var(--mu)] placeholder:opacity-75"
                value={values.name}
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
                autoComplete="new-password"
                placeholder="Create a strong password"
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

          {serverErr && (
            <div
              className="flex items-center gap-2 px-3 py-2.5 mt-1 mb-3.5 rounded-[10px] bg-[rgba(229,50,45,0.1)] border border-[rgba(229,50,45,0.28)] text-[var(--pr)] text-[13.5px] font-medium"
              role="alert"
            >
              {serverErr}
            </div>
          )}

          <button
            type="submit"
            className="w-full mt-1.5 py-3 px-[18px] border-0 rounded-[11px] bg-[linear-gradient(135deg,var(--pr),#c8231e)] text-white font-semibold text-[15px] cursor-pointer shadow-[0_8px_20px_rgba(229,50,45,0.25)] hover:enabled:-translate-y-[1px] hover:enabled:shadow-[0_10px_24px_rgba(229,50,45,0.32)] disabled:opacity-65 disabled:cursor-not-allowed transition-all"
            disabled={authMutation.isPending}
          >
            {authMutation.isPending
              ? "Creating account..."
              : "Create Free Account"}
          </button>

          <p className="mt-[18px] mb-0 text-center text-sm text-[var(--mu)]">
            Already have an account?{" "}
            <Link
              className="text-[var(--ac)] font-semibold hover:underline"
              to="/login"
            >
              Sign in
            </Link>
          </p>
        </form>
      )}
    </Formik>
  );
}
