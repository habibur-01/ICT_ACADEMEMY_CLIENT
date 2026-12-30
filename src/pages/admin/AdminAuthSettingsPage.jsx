import { useEffect, useState } from "react";
import { KeyRound, Loader2, MailCheck, Save, ShieldCheck } from "lucide-react";
import { api } from "../../api/client";
import { errorToast, successToast } from "../../utils/alert";

export function AdminAuthSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [requireEmailVerification, setRequireEmailVerification] = useState(true);
  const [requireLoginOtp, setRequireLoginOtp] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get("/api/admin/auth-settings")
      .then((res) => {
        if (!active) return;
        const d = res.data?.data ?? res.data ?? {};
        if (d.require_email_verification !== undefined) {
          setRequireEmailVerification(Boolean(d.require_email_verification));
        }
        if (d.require_login_otp !== undefined) {
          setRequireLoginOtp(Boolean(d.require_login_otp));
        }
      })
      .catch((err) => {
        if (active) {
          errorToast(
            err?.response?.data?.message || "Failed to load authentication settings."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch("/api/admin/auth-settings", {
        require_email_verification: requireEmailVerification,
        require_login_otp: requireLoginOtp,
      });
      successToast("Authentication settings saved.");
    } catch (err) {
      errorToast(
        err?.response?.data?.message || "Failed to save authentication settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="border-b border-[var(--bd)] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--ac)]/10 text-[var(--ac)]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
              Auth & Security Settings
            </h1>
            <p className="mt-0.5 text-sm text-[var(--mu)]">
              Control registration email verification and login OTP requirements across the platform.
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
          Loading settings…
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          <label className="flex items-start justify-between gap-4 rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 cursor-pointer hover:border-[var(--ac)]/40 transition-colors">
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <MailCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[var(--tx)]">
                  Require Email Verification on Registration & Login
                </h2>
                <p className="mt-1 text-xs text-[var(--mu)] leading-relaxed">
                  When enabled, new users receive a verification link by email and must verify before logging in. When disabled, no verification email is sent and users can log in immediately after registration.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={requireEmailVerification}
              onChange={(e) => setRequireEmailVerification(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 rounded border-[var(--bd)] accent-[var(--ac)]"
            />
          </label>

          <label className="flex items-start justify-between gap-4 rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 cursor-pointer hover:border-[var(--ac)]/40 transition-colors">
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[var(--tx)]">
                  Require 6-Digit Email OTP on Login (2FA)
                </h2>
                <p className="mt-1 text-xs text-[var(--mu)] leading-relaxed">
                  When enabled, after entering email and password, users must enter a 6-digit one-time code sent to their email to finish signing in.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={requireLoginOtp}
              onChange={(e) => setRequireLoginOtp(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 rounded border-[var(--bd)] accent-[var(--ac)]"
            />
          </label>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--ac)] hover:opacity-90 disabled:opacity-50 px-5 py-2.5 text-xs font-bold text-white"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Security Settings
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
