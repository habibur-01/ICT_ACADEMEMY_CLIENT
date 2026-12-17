import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Formik, Form, Field } from "formik";
import {
  ArrowLeft,
  Mail,
  ShieldCheck,
  LockKeyhole,
  RefreshCw,
} from "lucide-react";

import { api } from "../../api/client";
import AuthLayout from "../../layouts/AuthLayout";
import { forgotPassword, resetPassword, verifyResetOtp } from "../../server/auth/auth";
import { successToast } from "../../utils/alert";

export function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Send OTP, 2: Verify OTP, 3: Reset Password
  const [email, setEmail] = useState("");
  const [verifiedOtp, setVerifiedOtp] = useState("");

  const [timer, setTimer] = useState(300);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);

  // OTP countdown
  useEffect(() => {
    if (step !== 2 || timer <= 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [step, timer]);

  const clearMessages = () => {
    setError("");
    setMessage("");
  };

  const getErrorMessage = (err) =>
    err.response?.data?.message ||
    err.message ||
    "Something went wrong. Please try again.";

  // STEP 1: Send OTP
  const handleSendCode = async (values) => {
    clearMessages();
    setBusy(true);

    try {
      const response = await forgotPassword(values.email.trim());

      // Supports both Axios response and response.data
      const data = response.data ?? response;

      setEmail(values.email.trim());
      setTimer(300);
      setStep(2);

      setMessage(data.message || "Verification code sent to your email.");
      successToast(data.message || "Verification code sent to your email.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // STEP 2: Resend OTP
  const handleResendCode = async () => {
    clearMessages();
    setResending(true);

    try {
      const response = await forgotPassword(email);
      const data = response.data ?? response;

      setTimer(300);
      setMessage(data.message || "A new verification code has been sent.");
      successToast(data.message || "A new verification code has been sent.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  // STEP 2: Verify OTP
  const handleVerifyOtp = async (values) => {
    console.log("🚀 ~ handleVerifyOtp ~ values:", values)
    clearMessages();
    setBusy(true);

    try {
      const { data } = await verifyResetOtp({
        email,
        otp: values.otp,
      });

      setVerifiedOtp(values.otp);
      setStep(3);
      setMessage(data.message || "Email verified successfully.");
      successToast(data.message || "Email verified successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // STEP 3: Reset Password
  const handleResetPassword = async (values) => {
    clearMessages();
    setBusy(true);

    try {
      const { data } = await resetPassword({
        email,
        newPassword: values.newPassword,
      });

      setMessage(data.message || "Password reset successful.");
      successToast(data.message || "Password reset successful.");

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const changeEmail = () => {
    setStep(1);
    setEmail("");
    setVerifiedOtp("");
    setTimer(60);
    clearMessages();
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds,
    ).padStart(2, "0")}`;
  };

  return (
    <AuthLayout>
      <div className="auth-form">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Forgot Password?</h1>

          <p className="mt-2 text-sm text-gray-600">
            {step === 1 &&
              "Enter your email address to receive a password reset code."}

            {step === 2 && `We sent a verification code to ${email}.`}

            {step === 3 && "Your email is verified. Create your new password."}
          </p>
        </div>

        {/* STEP INDICATOR */}
        <div className="flex items-center gap-2 mb-6">
          {[1, 2, 3].map((number) => (
            <div
              key={number}
              className={`h-1.5 flex-1 rounded-full ${
                step >= number ? "bg-indigo-600" : "bg-gray-200"
              }`}
            />
          ))}
        </div>

        {/* STEP 1: EMAIL FORM */}
        {step === 1 && (
          <Formik
            initialValues={{ email: "" }}
            validate={(values) => {
              const errors = {};

              if (!values.email) {
                errors.email = "Email is required";
              } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
                errors.email = "Enter a valid email address";
              }

              return errors;
            }}
            onSubmit={handleSendCode}
          >
            {({ errors, touched }) => (
              <Form>
                <div className="auth-field">
                  <label htmlFor="reset-email">Email address</label>

                  <div className="auth-input">
                    <Mail className="auth-icon" size={16} />

                    <Field
                      id="reset-email"
                      name="email"
                      type="email"
                      placeholder="Enter your email address"
                      autoComplete="email"
                      disabled={busy}
                    />
                  </div>

                  {touched.email && errors.email && (
                    <p className="auth-err">{errors.email}</p>
                  )}
                </div>

                <button className="auth-btn" type="submit" disabled={busy}>
                  {busy ? "Sending code..." : "Send Reset Code"}
                </button>
              </Form>
            )}
          </Formik>
        )}

        {/* STEP 2: OTP FORM */}
        {step === 2 && (
          <Formik
            initialValues={{ otp: "" }}
            validate={(values) => {
              const errors = {};

              if (!/^[0-9]{6}$/.test(values.otp)) {
                errors.otp = "Enter a valid 6-digit code";
              }

              return errors;
            }}
            onSubmit={handleVerifyOtp}
          >
            {({ values, setFieldValue, errors, touched }) => (
              <Form>
                <div className="auth-field">
                  <label htmlFor="reset-otp">Verification code</label>

                  <div className="auth-input">
                    <ShieldCheck className="auth-icon" size={16} />

                    <Field
                      id="reset-otp"
                      name="otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="Enter 6-digit code"
                      maxLength={6}
                      disabled={busy}
                      value={values.otp}
                      onChange={(e) =>
                        setFieldValue(
                          "otp",
                          e.target.value.replace(/\D/g, "").slice(0, 6),
                        )
                      }
                    />
                  </div>

                  {touched.otp && errors.otp && (
                    <p className="auth-err">{errors.otp}</p>
                  )}
                </div>

                <div className="flex items-center justify-between mb-5 text-sm">
                  <span className="text-gray-500">
                    Didn't receive the code?
                  </span>

                  {timer > 0 ? (
                    <span className="font-semibold text-indigo-600">
                      {formatTime(timer)}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendCode}
                      disabled={resending || busy}
                      className="flex items-center gap-1 font-semibold text-indigo-600 disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw size={14} />
                      {resending ? "Sending..." : "Resend Code"}
                    </button>
                  )}
                </div>

                <button
                  className="auth-btn"
                  type="submit"
                  disabled={busy || values.otp.length !== 6 || timer === 0}
                >
                  {busy ? "Verifying..." : "Verify Email"}
                </button>

                <button
                  type="button"
                  onClick={changeEmail}
                  disabled={busy || resending}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ArrowLeft size={16} />
                  Change email address
                </button>
              </Form>
            )}
          </Formik>
        )}

        {/* STEP 3: RESET PASSWORD FORM */}
        {step === 3 && (
          <Formik
            initialValues={{
              newPassword: "",
              confirmPassword: "",
            }}
            validate={(values) => {
              const errors = {};

              if (values.newPassword.length < 6) {
                errors.newPassword = "Password must be at least 6 characters";
              }

              if (!values.confirmPassword) {
                errors.confirmPassword = "Please confirm your password";
              } else if (values.newPassword !== values.confirmPassword) {
                errors.confirmPassword = "Passwords do not match";
              }

              return errors;
            }}
            onSubmit={handleResetPassword}
          >
            {({ errors, touched }) => (
              <Form>
                <div className="auth-field">
                  <label htmlFor="new-password">New password</label>

                  <div className="auth-input">
                    <LockKeyhole className="auth-icon" size={16} />

                    <Field
                      id="new-password"
                      name="newPassword"
                      type="password"
                      placeholder="Enter new password"
                      autoComplete="new-password"
                      disabled={busy}
                    />
                  </div>

                  {touched.newPassword && errors.newPassword && (
                    <p className="auth-err">{errors.newPassword}</p>
                  )}
                </div>

                <div className="auth-field">
                  <label htmlFor="confirm-password">Confirm password</label>

                  <div className="auth-input">
                    <LockKeyhole className="auth-icon" size={16} />

                    <Field
                      id="confirm-password"
                      name="confirmPassword"
                      type="password"
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      disabled={busy}
                    />
                  </div>

                  {touched.confirmPassword && errors.confirmPassword && (
                    <p className="auth-err">{errors.confirmPassword}</p>
                  )}
                </div>

                <button className="auth-btn" type="submit" disabled={busy}>
                  {busy ? "Resetting..." : "Reset Password"}
                </button>
              </Form>
            )}
          </Formik>
        )}

        {/* GLOBAL ERROR / SUCCESS */}
        {error && (
          <div className="auth-err mt-4" role="alert">
            {error}
          </div>
        )}

        {message && (
          <p className="auth-success mt-4 text-center" role="status">
            {message}
          </p>
        )}

        <div className="auth-footer flex justify-center items-center gap-2 mt-5">
          <ArrowLeft size={15} />
          <Link to="/login">Back to Login</Link>
        </div>
      </div>
    </AuthLayout>
  );
}
