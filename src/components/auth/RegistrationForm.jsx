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
      setServerErr(
        err.response?.data?.message || err.message || "Something went wrong",
      );
      errorToast(
        err.response?.data?.message || err.message || "Something went wrong",
      );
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
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-tabs" role="tablist">
            <Link to="/login">Login</Link>

            <Link to="/register" className="on">
              Register
            </Link>
          </div>

          <div className="auth-head">
            <h2>Create student account</h2>
            <p className="mu">
              ফ্রি অ্যাকাউন্ট খুলে কোর্স ও ফ্রি ক্লাসে যুক্ত হন
            </p>
          </div>

          <div className="auth-field">
            <label htmlFor="auth-name">Full name</label>

            <div
              className={
                "auth-input" + (touched.name && errors.name ? " has-err" : "")
              }
            >
              <User className="auth-icon" size={16} />
              <input
                id="auth-name"
                name="name"
                autoComplete="name"
                placeholder="আপনার পুরো নাম"
                value={values.name}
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
                autoComplete="new-password"
                placeholder="Create a strong password"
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

          {serverErr && (
            <div className="auth-err" role="alert">
              {serverErr}
            </div>
          )}

          <button
            type="submit"
            className="auth-btn"
            disabled={authMutation.isPending}
          >
            {authMutation.isPending
              ? "Creating account..."
              : "Create Free Account"}
          </button>

          <p className="auth-foot">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      )}
    </Formik>
  );
}
