import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Mail,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import { verifyEmail } from "../../server/auth/auth";
import { useMutation } from "@tanstack/react-query";

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const token = params.get("token");
  const started = useRef(false);

  const [status, setStatus] = useState(token ? "loading" : "error");

  const [message, setMessage] = useState(
    token
      ? "Please wait while we verify your email address."
      : "Your activation link is missing.",
  );

  useEffect(() => {
    if (!token || started.current) return;

    started.current = true;

    let timer;

    const activateEmail = async () => {
      try {
        const response = await verifyEmail(token);

        setStatus("success");
        setMessage(
          response.data?.message ||
            "Your email has been verified successfully.",
        );

        timer = setTimeout(() => {
          navigate("/login", { replace: true });
        }, 2000);
      } catch (error) {
        setStatus("error");
        setMessage(
          error.response?.data?.message ||
            "This activation link is invalid or expired.",
        );
      }
    };

    activateEmail();

    return () => clearTimeout(timer);
  }, [token, navigate]);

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

  const isLoading = status === "loading";
  const isSuccess = status === "success";
  const isError = status === "error";

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-9">
          {/* Brand */}
          <div className="mb-8 flex flex-col items-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <ShieldCheck size={26} />
            </div>

            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              ICT Academy
            </h1>

            <p className="mt-1 text-sm text-slate-500">Account verification</p>
          </div>

          {/* Status Icon */}
          <div className="flex flex-col items-center text-center">
            <div
              className={`mb-6 flex h-20 w-20 items-center justify-center rounded-full ${
                isLoading
                  ? "bg-indigo-50 text-indigo-600"
                  : isSuccess
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-red-50 text-red-600"
              }`}
            >
              {isLoading && <LoaderCircle size={40} className="animate-spin" />}

              {isSuccess && <CheckCircle2 size={42} />}

              {isError && <XCircle size={42} />}
            </div>

            {/* Heading */}
            <h2 className="text-2xl font-bold text-slate-900">
              {isLoading && "Verifying your email"}
              {isSuccess && "Email verified!"}
              {isError && "Verification failed"}
            </h2>

            {/* Description */}
            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">
              {message}
            </p>

            {/* Loading */}
            {isLoading && (
              <div className="mt-7 w-full">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-1/2 animate-pulse rounded-full bg-indigo-600" />
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Please don't close this page...
                </p>
              </div>
            )}

            {/* Success */}
            {isSuccess && (
              <div className="mt-7 w-full">
                <div className="mb-5 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  Your account is now active. You can sign in.
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/login", { replace: true })}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                >
                  Continue to login
                  <ArrowRight size={17} />
                </button>
              </div>
            )}

            {/* Error */}
            {isError && (
              <div className="mt-7 w-full">
                <div className="mb-5 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-left text-sm text-red-700">
                  <p className="font-semibold">Unable to verify account</p>
                  <p className="mt-1 text-red-600">{message}</p>
                </div>

                <Link
                  to="/login"
                  className="flex w-full items-center justify-center rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                >
                  <p className="text-white">Back to login</p>
                </Link>

                <p className="mt-5 text-sm text-slate-500">
                  Need a new activation link?{" "}
                  <button
                    type="button"
                    onClick={() => resendMutation.mutate()}
                    disabled={resendMutation.isPending}
                    className="font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    {resendMutation.isPending
                      ? "Sending Mail..."
                      : "Request again"}
                  </button>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Mail size={14} />
          Secure email verification by ICT Academy
        </p>
      </div>
    </div>
  );
}
